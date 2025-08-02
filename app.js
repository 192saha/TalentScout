// TalentScout Intelligent Hiring Assistant
class HiringAssistant {
    constructor() {
        this.candidateData = {};
        this.conversationHistory = [];
        this.currentStage = 'welcome';
        this.techQuestions = [];
        this.currentQuestionIndex = 0;
        this.isWaitingForResponse = false;
        
        // Initialize tech questions database
        this.initTechQuestions();
        
        // Initialize conversation stages
        this.conversationStages = [
            'welcome', 'name_collection', 'contact_collection', 
            'experience_collection', 'position_collection', 
            'location_collection', 'tech_stack_collection',
            'technical_assessment', 'summary_review', 'completion'
        ];
        
        this.fallbackResponses = [
            "I'm sorry, I didn't quite understand that. Could you please rephrase your response?",
            "Let me help you with that. Could you provide more details?",
            "I'm here to assist you with your job application. Could you please clarify your response?",
            "That's an interesting point! Could you elaborate a bit more?",
            "I want to make sure I understand correctly. Could you please rephrase that?"
        ];
    }

    initTechQuestions() {
        this.techQuestionsDB = {
            "Python": [
                "Explain the difference between a list and a tuple in Python",
                "What is the Global Interpreter Lock (GIL) and how does it affect multithreading?",
                "How do you handle exceptions in Python? Give an example",
                "What are Python decorators and when would you use them?",
                "Explain the difference between deep copy and shallow copy"
            ],
            "JavaScript": [
                "What is the event loop in JavaScript and how does it work?",
                "Explain the difference between var, let, and const",
                "What are closures in JavaScript and provide an example",
                "How does prototypal inheritance work in JavaScript?",
                "What is the difference between synchronous and asynchronous code?"
            ],
            "React": [
                "What is the Virtual DOM and how does it improve performance?",
                "Explain the difference between functional and class components",
                "What are React hooks and which ones have you used?",
                "How do you handle state management in a large React application?",
                "What is the purpose of useEffect hook and when does it run?"
            ],
            "Node.js": [
                "What is the event-driven architecture in Node.js?",
                "How do you handle asynchronous operations in Node.js?",
                "What is the difference between require() and import in Node.js?",
                "How do you handle errors in Node.js applications?",
                "What are streams in Node.js and when would you use them?"
            ],
            "Java": [
                "Explain the concept of Object-Oriented Programming in Java",
                "What is the difference between abstract classes and interfaces?",
                "How does garbage collection work in Java?",
                "What are the different types of exceptions in Java?",
                "Explain the concept of multithreading in Java"
            ],
            "SQL": [
                "What is the difference between INNER JOIN and LEFT JOIN?",
                "How do you optimize a slow-running SQL query?",
                "What are indexes and how do they improve database performance?",
                "Explain the concept of database normalization",
                "What is the difference between DELETE, DROP, and TRUNCATE?"
            ],
            "AWS": [
                "What are the main differences between EC2, Lambda, and ECS?",
                "How do you secure data in AWS S3 buckets?",
                "What is the difference between RDS and DynamoDB?",
                "How do you implement auto-scaling in AWS?",
                "What are VPCs and how do they improve security?"
            ],
            "Docker": [
                "What is the difference between a Docker image and a container?",
                "How do you optimize Docker images for production?",
                "What is Docker Compose and when would you use it?",
                "How do you handle persistent data in Docker containers?",
                "What are the security best practices for Docker?"
            ]
        };
    }

    init() {
        this.initEventListeners();
    }

    initEventListeners() {
        // Start interview button
        const startButton = document.getElementById('start-interview');
        if (startButton) {
            startButton.onclick = () => {
                this.startInterview();
            };
        }

        // Send button and Enter key
        const sendButton = document.getElementById('send-button');
        const chatInput = document.getElementById('chat-input');
        
        if (sendButton) {
            sendButton.onclick = () => {
                this.handleUserResponse();
            };
        }

        if (chatInput) {
            chatInput.onkeypress = (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.handleUserResponse();
                }
            };
        }

        // Summary screen buttons
        const downloadButton = document.getElementById('download-summary');
        const restartButton = document.getElementById('restart-interview');
        
        if (downloadButton) {
            downloadButton.onclick = () => {
                this.downloadSummary();
            };
        }

        if (restartButton) {
            restartButton.onclick = () => {
                this.restartInterview();
            };
        }
    }

    startInterview() {
        // Hide welcome screen and show chat interface
        const welcomeScreen = document.getElementById('welcome-screen');
        const chatInterface = document.getElementById('chat-interface');
        
        if (welcomeScreen && chatInterface) {
            welcomeScreen.style.display = 'none';
            chatInterface.style.display = 'block';
            chatInterface.classList.remove('hidden');
            
            // Enable chat input
            const chatInput = document.getElementById('chat-input');
            const sendButton = document.getElementById('send-button');
            
            if (chatInput) chatInput.disabled = false;
            if (sendButton) sendButton.disabled = false;
            
            // Start with welcome message
            this.currentStage = 'name_collection';
            this.updateProgress(0);
            
            setTimeout(() => {
                this.addBotMessage("Hello! Welcome to TalentScout's hiring process. I'm your AI assistant and I'll be guiding you through our initial screening. Let's start with some basic information.");
                
                setTimeout(() => {
                    this.addBotMessage("What's your full name?");
                    this.showSuggestions(['Enter your first and last name']);
                }, 1000);
            }, 500);
        }
    }

    handleUserResponse() {
        const input = document.getElementById('chat-input');
        if (!input) return;
        
        const userMessage = input.value.trim();
        
        if (!userMessage || this.isWaitingForResponse) return;
        
        // Add user message to chat
        this.addUserMessage(userMessage);
        input.value = '';
        this.clearSuggestions();
        
        // Process the response based on current stage
        this.processUserResponse(userMessage);
    }

    processUserResponse(response) {
        this.isWaitingForResponse = true;
        
        // Add typing indicator
        this.showTypingIndicator();
        
        setTimeout(() => {
            this.hideTypingIndicator();
            
            switch (this.currentStage) {
                case 'name_collection':
                    this.handleNameCollection(response);
                    break;
                case 'contact_collection':
                    this.handleContactCollection(response);
                    break;
                case 'experience_collection':
                    this.handleExperienceCollection(response);
                    break;
                case 'position_collection':
                    this.handlePositionCollection(response);
                    break;
                case 'location_collection':
                    this.handleLocationCollection(response);
                    break;
                case 'tech_stack_collection':
                    this.handleTechStackCollection(response);
                    break;
                case 'technical_assessment':
                    this.handleTechnicalAssessment(response);
                    break;
                case 'summary_review':
                    this.handleSummaryReview(response);
                    break;
                default:
                    this.handleFallback(response);
            }
            
            this.isWaitingForResponse = false;
        }, 1500);
    }

    handleNameCollection(response) {
        if (this.validateName(response)) {
            this.candidateData.name = response;
            this.conversationHistory.push({ stage: 'name', response });
            
            this.addBotMessage(`Nice to meet you, ${response}! Now I'll need your contact information.`);
            
            setTimeout(() => {
                this.addBotMessage("What's your email address?");
                this.showSuggestions(['example@email.com']);
                this.currentStage = 'contact_collection';
                this.candidateData.contactStep = 'email';
                this.updateProgress(1);
            }, 1000);
        } else {
            this.addBotMessage("Please provide your full name (first and last name).");
            this.showSuggestions(['John Smith', 'Jane Doe']);
        }
    }

    handleContactCollection(response) {
        if (this.candidateData.contactStep === 'email') {
            if (this.validateEmail(response)) {
                this.candidateData.email = response;
                this.addBotMessage("Great! Now, what's your phone number?");
                this.showSuggestions(['+1 (555) 123-4567', '+44 20 1234 5678']);
                this.candidateData.contactStep = 'phone';
            } else {
                this.addBotMessage("Please provide a valid email address (e.g., john@example.com).");
                this.showSuggestions(['john@example.com', 'jane.doe@company.com']);
            }
        } else if (this.candidateData.contactStep === 'phone') {
            if (this.validatePhone(response)) {
                this.candidateData.phone = response;
                this.conversationHistory.push({ stage: 'contact', email: this.candidateData.email, phone: response });
                
                this.addBotMessage("Perfect! Now let's talk about your professional background.");
                
                setTimeout(() => {
                    this.addBotMessage("How many years of professional experience do you have in technology?");
                    this.showSuggestions(['0-1 years', '2-5 years', '5-10 years', '10+ years']);
                    this.currentStage = 'experience_collection';
                    this.updateProgress(2);
                }, 1000);
            } else {
                this.addBotMessage("Please provide a valid phone number.");
                this.showSuggestions(['+1 (555) 123-4567', '+44 20 1234 5678']);
            }
        }
    }

    handleExperienceCollection(response) {
        this.candidateData.experience = response;
        this.conversationHistory.push({ stage: 'experience', response });
        
        this.addBotMessage(`${response} of experience - that's great! What type of position are you interested in?`);
        
        setTimeout(() => {
            this.addBotMessage("Please specify the role(s) you're looking for:");
            this.showSuggestions([
                'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
                'DevOps Engineer', 'Data Scientist', 'Mobile Developer'
            ]);
            this.currentStage = 'position_collection';
        }, 1000);
    }

    handlePositionCollection(response) {
        this.candidateData.position = response;
        this.conversationHistory.push({ stage: 'position', response });
        
        this.addBotMessage(`Excellent! ${response} is a great field. Where are you currently located?`);
        
        setTimeout(() => {
            this.addBotMessage("Please provide your current location (city, country):");
            this.showSuggestions(['New York, USA', 'London, UK', 'Toronto, Canada', 'Remote']);
            this.currentStage = 'location_collection';
        }, 1000);
    }

    handleLocationCollection(response) {
        this.candidateData.location = response;
        this.conversationHistory.push({ stage: 'location', response });
        
        this.addBotMessage(`Got it! Now for the technical part - I'd like to understand your tech stack.`);
        
        setTimeout(() => {
            this.addBotMessage("Please list your technical skills (programming languages, frameworks, tools). Separate them with commas:");
            this.showSuggestions([
                'Python, Django, PostgreSQL',
                'JavaScript, React, Node.js',
                'Java, Spring Boot, MySQL'
            ]);
            this.currentStage = 'tech_stack_collection';
            this.updateProgress(3);
        }, 1000);
    }

    handleTechStackCollection(response) {
        this.candidateData.techStack = response.split(',').map(tech => tech.trim());
        this.conversationHistory.push({ stage: 'tech_stack', response });
        
        // Generate technical questions based on tech stack
        this.generateTechnicalQuestions();
        
        this.addBotMessage(`Great! I can see you work with: ${this.candidateData.techStack.join(', ')}`);
        
        setTimeout(() => {
            if (this.techQuestions.length > 0) {
                this.addBotMessage(`Now I'll ask you ${this.techQuestions.length} technical questions to better understand your expertise. Let's begin!`);
                
                setTimeout(() => {
                    this.currentStage = 'technical_assessment';
                    this.currentQuestionIndex = 0;
                    this.updateProgress(4);
                    this.askNextTechnicalQuestion();
                }, 1000);
            } else {
                this.addBotMessage("I notice your tech stack includes some specialized technologies. Let's proceed to the summary.");
                this.currentStage = 'summary_review';
                this.showSummary();
            }
        }, 1000);
    }

    generateTechnicalQuestions() {
        this.techQuestions = [];
        const availableTechs = Object.keys(this.techQuestionsDB);
        
        this.candidateData.techStack.forEach(tech => {
            const normalizedTech = this.findMatchingTech(tech, availableTechs);
            if (normalizedTech && this.techQuestionsDB[normalizedTech]) {
                const questions = this.techQuestionsDB[normalizedTech];
                const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
                this.techQuestions.push({
                    technology: normalizedTech,
                    question: randomQuestion,
                    answer: null
                });
            }
        });
        
        // Limit to 5 questions maximum
        this.techQuestions = this.techQuestions.slice(0, 5);
    }

    findMatchingTech(userTech, availableTechs) {
        const userTechLower = userTech.toLowerCase();
        
        // Direct match
        const directMatch = availableTechs.find(tech => 
            tech.toLowerCase() === userTechLower
        );
        if (directMatch) return directMatch;
        
        // Partial match
        const partialMatch = availableTechs.find(tech => 
            userTechLower.includes(tech.toLowerCase()) || 
            tech.toLowerCase().includes(userTechLower)
        );
        if (partialMatch) return partialMatch;
        
        // Special cases
        const specialCases = {
            'js': 'JavaScript',
            'nodejs': 'Node.js',
            'node': 'Node.js',
            'reactjs': 'React',
            'py': 'Python',
            'mysql': 'SQL',
            'postgresql': 'SQL',
            'postgres': 'SQL',
            'mongodb': 'SQL'
        };
        
        return specialCases[userTechLower] || null;
    }

    askNextTechnicalQuestion() {
        if (this.currentQuestionIndex < this.techQuestions.length) {
            const currentQ = this.techQuestions[this.currentQuestionIndex];
            this.addBotMessage(`**${currentQ.technology} Question ${this.currentQuestionIndex + 1}/${this.techQuestions.length}:**`);
            
            setTimeout(() => {
                this.addBotMessage(currentQ.question);
                this.showSuggestions(['Provide your answer...']);
            }, 500);
        } else {
            this.completeAssessment();
        }
    }

    handleTechnicalAssessment(response) {
        // Store the answer
        this.techQuestions[this.currentQuestionIndex].answer = response;
        
        this.addBotMessage("Thank you for your answer!");
        
        this.currentQuestionIndex++;
        
        setTimeout(() => {
            if (this.currentQuestionIndex < this.techQuestions.length) {
                this.askNextTechnicalQuestion();
            } else {
                this.completeAssessment();
            }
        }, 1000);
    }

    completeAssessment() {
        this.conversationHistory.push({ 
            stage: 'technical_assessment', 
            questions: this.techQuestions 
        });
        
        this.addBotMessage("Excellent! You've completed the technical assessment. Let me prepare a summary of our conversation.");
        
        setTimeout(() => {
            this.currentStage = 'summary_review';
            this.updateProgress(5);
            this.showSummary();
        }, 2000);
    }

    showSummary() {
        // Hide chat interface and show summary
        const chatInterface = document.getElementById('chat-interface');
        const summaryScreen = document.getElementById('summary-screen');
        
        if (chatInterface) {
            chatInterface.style.display = 'none';
            chatInterface.classList.add('hidden');
        }
        if (summaryScreen) {
            summaryScreen.style.display = 'block';
            summaryScreen.classList.remove('hidden');
        }
        
        // Generate summary content
        const summaryContent = document.getElementById('summary-content');
        if (summaryContent) {
            summaryContent.innerHTML = this.generateSummaryHTML();
        }
    }

    generateSummaryHTML() {
        const techQuestionsHTML = this.techQuestions.map(q => `
            <div class="question-item">
                <div class="question-text">${q.technology}: ${q.question}</div>
                <div class="answer-text"><strong>Answer:</strong> ${q.answer || 'No answer provided'}</div>
            </div>
        `).join('');

        return `
            <div class="summary-section">
                <h3>Personal Information</h3>
                <div class="summary-item">
                    <span class="summary-label">Name:</span>
                    <span class="summary-value">${this.candidateData.name || 'N/A'}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Email:</span>
                    <span class="summary-value">${this.candidateData.email || 'N/A'}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Phone:</span>
                    <span class="summary-value">${this.candidateData.phone || 'N/A'}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Location:</span>
                    <span class="summary-value">${this.candidateData.location || 'N/A'}</span>
                </div>
            </div>

            <div class="summary-section">
                <h3>Professional Information</h3>
                <div class="summary-item">
                    <span class="summary-label">Experience:</span>
                    <span class="summary-value">${this.candidateData.experience || 'N/A'}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Desired Position:</span>
                    <span class="summary-value">${this.candidateData.position || 'N/A'}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Tech Stack:</span>
                    <span class="summary-value">${this.candidateData.techStack?.join(', ') || 'N/A'}</span>
                </div>
            </div>

            ${this.techQuestions.length > 0 ? `
                <div class="tech-questions">
                    <h4>Technical Assessment Results</h4>
                    ${techQuestionsHTML}
                </div>
            ` : ''}

            <div class="summary-section">
                <h3>Next Steps</h3>
                <p>Thank you for completing the initial screening! Our recruitment team will review your responses and contact you within 2-3 business days if your profile matches our current opportunities.</p>
                <p>If you have any questions, please contact us at <strong>hr@talentscout.com</strong></p>
            </div>
        `;
    }

    downloadSummary() {
        const summaryData = {
            candidate: this.candidateData,
            technicalQuestions: this.techQuestions,
            conversationHistory: this.conversationHistory,
            timestamp: new Date().toISOString(),
            interviewId: this.generateInterviewId()
        };

        const blob = new Blob([JSON.stringify(summaryData, null, 2)], { 
            type: 'application/json' 
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `talentscout-interview-${this.candidateData.name?.replace(/\s+/g, '-') || 'candidate'}-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    generateInterviewId() {
        return 'TS-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }

    restartInterview() {
        // Reset all data
        this.candidateData = {};
        this.conversationHistory = [];
        this.techQuestions = [];
        this.currentQuestionIndex = 0;
        this.currentStage = 'welcome';
        
        // Reset UI
        const summaryScreen = document.getElementById('summary-screen');
        const welcomeScreen = document.getElementById('welcome-screen');
        const chatMessages = document.getElementById('chat-messages');
        const chatInput = document.getElementById('chat-input');
        
        if (summaryScreen) {
            summaryScreen.style.display = 'none';
            summaryScreen.classList.add('hidden');
        }
        if (welcomeScreen) {
            welcomeScreen.style.display = 'block';
            welcomeScreen.classList.remove('hidden');
        }
        if (chatMessages) chatMessages.innerHTML = '';
        if (chatInput) chatInput.value = '';
        
        this.updateProgress(0);
        this.clearSuggestions();
    }

    // UI Helper Methods
    addBotMessage(message) {
        const messagesContainer = document.getElementById('chat-messages');
        if (!messagesContainer) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <p>${message}</p>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    addUserMessage(message) {
        const messagesContainer = document.getElementById('chat-messages');
        if (!messagesContainer) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">👤</div>
            <div class="message-content">
                <p>${message}</p>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('chat-messages');
        if (!messagesContainer) return;
        
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot typing-message';
        typingDiv.id = 'typing-indicator';
        
        typingDiv.innerHTML = `
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    showSuggestions(suggestions) {
        const suggestionsContainer = document.getElementById('input-suggestions');
        if (!suggestionsContainer) return;
        
        suggestionsContainer.innerHTML = '';
        
        suggestions.forEach(suggestion => {
            const chip = document.createElement('button');
            chip.className = 'suggestion-chip';
            chip.textContent = suggestion;
            chip.onclick = () => {
                const chatInput = document.getElementById('chat-input');
                if (chatInput) {
                    chatInput.value = suggestion;
                    this.clearSuggestions();
                }
            };
            suggestionsContainer.appendChild(chip);
        });
    }

    clearSuggestions() {
        const suggestionsContainer = document.getElementById('input-suggestions');
        if (suggestionsContainer) {
            suggestionsContainer.innerHTML = '';
        }
    }

    updateProgress(stageIndex) {
        const progressFill = document.getElementById('progress-fill');
        const stages = document.querySelectorAll('.stage');
        
        // Update progress bar
        if (progressFill) {
            const progressPercent = (stageIndex / (this.conversationStages.length - 1)) * 100;
            progressFill.style.width = `${progressPercent}%`;
        }
        
        // Update stage indicators
        stages.forEach((stage, index) => {
            stage.classList.remove('active', 'completed');
            if (index < stageIndex) {
                stage.classList.add('completed');
            } else if (index === stageIndex) {
                stage.classList.add('active');
            }
        });
    }

    handleFallback(response) {
        const randomResponse = this.fallbackResponses[
            Math.floor(Math.random() * this.fallbackResponses.length)
        ];
        this.addBotMessage(randomResponse);
    }

    // Validation Methods
    validateName(name) {
        return name && name.trim().length >= 2 && name.includes(' ');
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    validatePhone(phone) {
        // Basic phone validation - accepts various formats
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
        return cleanPhone.length >= 7 && phoneRegex.test(cleanPhone);
    }

    handleSummaryReview(response) {
        // This stage is handled by showing the summary screen
        this.showSummary();
    }
}

// Initialize the application
function initApp() {
    if (typeof window.hiringAssistant === 'undefined') {
        window.hiringAssistant = new HiringAssistant();
        window.hiringAssistant.init();
    }
}

// Multiple initialization strategies to ensure it works
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Backup initialization
window.addEventListener('load', () => {
    if (typeof window.hiringAssistant === 'undefined') {
        initApp();
    }
});