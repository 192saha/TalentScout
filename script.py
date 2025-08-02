# Create a comprehensive Streamlit implementation for the Hiring Assistant Chatbot
# This will demonstrate all the key concepts and best practices

import json
import datetime

# Main Streamlit application file
streamlit_app_code = '''
import streamlit as st
import json
import datetime
import re
from typing import Dict, List, Optional, Any
import pandas as pd

# Import custom modules
from chatbot_engine import ChatBotEngine
from data_handler import DataHandler
from prompt_templates import PromptTemplates
from tech_questions import TechQuestionGenerator
from utils import InputValidator, ConversationManager

# Configure page
st.set_page_config(
    page_title="TalentScout - Intelligent Hiring Assistant",
    page_icon="🎯",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for professional styling
st.markdown("""
<style>
.main-header {
    background: linear-gradient(90deg, #1f4e79 0%, #2d5aa0 100%);
    padding: 2rem;
    border-radius: 10px;
    color: white;
    text-align: center;
    margin-bottom: 2rem;
}

.chat-container {
    background: #f8f9fa;
    border-radius: 10px;
    padding: 1rem;
    margin: 1rem 0;
}

.progress-indicator {
    background: #e9ecef;
    border-radius: 20px;
    padding: 0.5rem;
    margin: 1rem 0;
}

.candidate-info {
    background: #e8f4f8;
    border-left: 4px solid #2d5aa0;
    padding: 1rem;
    margin: 1rem 0;
    border-radius: 5px;
}

.tech-question {
    background: #fff3cd;
    border: 1px solid #ffeaa7;
    border-radius: 8px;
    padding: 1rem;
    margin: 0.5rem 0;
}

.success-message {
    background: #d4edda;
    border: 1px solid #c3e6cb;
    border-radius: 8px;
    padding: 1rem;
    color: #155724;
}

.warning-message {
    background: #fff3cd;
    border: 1px solid #ffeaa7;
    border-radius: 8px;
    padding: 1rem;
    color: #856404;
}
</style>
""", unsafe_allow_html=True)

class HiringAssistantApp:
    def __init__(self):
        self.chatbot_engine = ChatBotEngine()
        self.data_handler = DataHandler()
        self.prompt_templates = PromptTemplates()
        self.tech_questions = TechQuestionGenerator()
        self.input_validator = InputValidator()
        self.conversation_manager = ConversationManager()
        
        # Initialize session state
        self.init_session_state()
    
    def init_session_state(self):
        """Initialize all session state variables"""
        default_states = {
            'conversation_started': False,
            'current_stage': 'welcome',
            'candidate_data': {},
            'conversation_history': [],
            'tech_questions_generated': [],
            'current_question_index': 0,
            'waiting_for_response': False,
            'conversation_complete': False,
            'privacy_consent': False
        }
        
        for key, value in default_states.items():
            if key not in st.session_state:
                st.session_state[key] = value
    
    def render_header(self):
        """Render the main application header"""
        st.markdown("""
        <div class="main-header">
            <h1>🎯 TalentScout</h1>
            <h3>Intelligent Hiring Assistant</h3>
            <p>Streamlining technical recruitment through AI-powered screening</p>
        </div>
        """, unsafe_allow_html=True)
    
    def render_sidebar(self):
        """Render the sidebar with progress and information"""
        with st.sidebar:
            st.markdown("### Interview Progress")
            
            # Progress indicator
            stages = [
                "Welcome", "Personal Info", "Contact Details", 
                "Experience", "Position", "Location", "Tech Stack",
                "Technical Assessment", "Review", "Complete"
            ]
            
            current_stage_index = self.get_stage_index(st.session_state.current_stage)
            progress = (current_stage_index + 1) / len(stages)
            
            st.progress(progress)
            st.write(f"Stage: {stages[current_stage_index]} ({current_stage_index + 1}/{len(stages)})")
            
            # Candidate information summary
            if st.session_state.candidate_data:
                st.markdown("### Candidate Summary")
                candidate = st.session_state.candidate_data
                
                if 'name' in candidate:
                    st.write(f"**Name:** {candidate['name']}")
                if 'email' in candidate:
                    st.write(f"**Email:** {candidate['email']}")
                if 'experience' in candidate:
                    st.write(f"**Experience:** {candidate['experience']} years")
                if 'tech_stack' in candidate:
                    st.write(f"**Tech Stack:** {', '.join(candidate['tech_stack'])}")
            
            # Privacy notice
            st.markdown("### Privacy Notice")
            st.info("🔒 Your data is handled in compliance with GDPR. We collect only necessary information for recruitment purposes.")
            
            # Export options
            if st.session_state.conversation_complete:
                st.markdown("### Export Data")
                if st.button("📥 Download Interview Summary"):
                    self.export_candidate_data()
    
    def get_stage_index(self, stage: str) -> int:
        """Get the index of the current conversation stage"""
        stages = [
            'welcome', 'name_collection', 'contact_collection',
            'experience_collection', 'position_collection', 'location_collection',
            'tech_stack_collection', 'technical_assessment', 'summary_review', 'completion'
        ]
        return stages.index(stage) if stage in stages else 0
    
    def render_welcome_screen(self):
        """Render the welcome screen before starting conversation"""
        col1, col2, col3 = st.columns([1, 2, 1])
        
        with col2:
            st.markdown("""
            ### Welcome to TalentScout's Intelligent Hiring Assistant! 👋
            
            I'm here to help streamline your interview process. Here's what we'll cover:
            
            ✅ **Personal Information** - Basic contact details  
            ✅ **Professional Background** - Experience and career goals  
            ✅ **Technical Skills** - Your technology stack  
            ✅ **Technical Assessment** - Questions based on your expertise  
            ✅ **Summary & Next Steps** - Review and completion  
            
            **Estimated Time:** 10-15 minutes  
            **Data Privacy:** GDPR compliant, secure handling  
            """)
            
            # Privacy consent
            privacy_consent = st.checkbox(
                "I consent to the collection and processing of my personal data for recruitment purposes",
                value=st.session_state.privacy_consent
            )
            
            if privacy_consent != st.session_state.privacy_consent:
                st.session_state.privacy_consent = privacy_consent
            
            if st.button("🚀 Start Interview", disabled=not privacy_consent, type="primary"):
                st.session_state.conversation_started = True
                st.session_state.current_stage = 'name_collection'
                # Add initial bot message
                welcome_msg = self.prompt_templates.get_welcome_message()
                st.session_state.conversation_history.append(
                    {"role": "assistant", "content": welcome_msg, "timestamp": datetime.datetime.now()}
                )
                st.rerun()
    
    def render_chat_interface(self):
        """Render the main chat interface"""
        st.markdown('<div class="chat-container">', unsafe_allow_html=True)
        
        # Display conversation history
        for message in st.session_state.conversation_history:
            with st.chat_message(message["role"]):
                st.write(message["content"])
                if "timestamp" in message:
                    st.caption(f"🕒 {message['timestamp'].strftime('%H:%M:%S')}")
        
        # Chat input
        if not st.session_state.waiting_for_response and not st.session_state.conversation_complete:
            user_input = st.chat_input("Type your response here...")
            
            if user_input:
                self.handle_user_input(user_input)
        
        st.markdown('</div>', unsafe_allow_html=True)
    
    def handle_user_input(self, user_input: str):
        """Handle user input and generate appropriate responses"""
        # Add user message to history
        st.session_state.conversation_history.append({
            "role": "user", 
            "content": user_input,
            "timestamp": datetime.datetime.now()
        })
        
        # Process input based on current stage
        response = self.process_conversation_stage(user_input)
        
        # Add bot response to history
        if response:
            st.session_state.conversation_history.append({
                "role": "assistant",
                "content": response,
                "timestamp": datetime.datetime.now()
            })
        
        st.rerun()
    
    def process_conversation_stage(self, user_input: str) -> str:
        """Process user input based on current conversation stage"""
        stage = st.session_state.current_stage
        
        if stage == 'name_collection':
            return self.handle_name_collection(user_input)
        elif stage == 'contact_collection':
            return self.handle_contact_collection(user_input)
        elif stage == 'experience_collection':
            return self.handle_experience_collection(user_input)
        elif stage == 'position_collection':
            return self.handle_position_collection(user_input)
        elif stage == 'location_collection':
            return self.handle_location_collection(user_input)
        elif stage == 'tech_stack_collection':
            return self.handle_tech_stack_collection(user_input)
        elif stage == 'technical_assessment':
            return self.handle_technical_assessment(user_input)
        elif stage == 'summary_review':
            return self.handle_summary_review(user_input)
        else:
            return self.handle_fallback(user_input)
    
    def handle_name_collection(self, user_input: str) -> str:
        """Handle name collection stage"""
        if self.input_validator.is_valid_name(user_input):
            st.session_state.candidate_data['name'] = user_input.strip()
            st.session_state.current_stage = 'contact_collection'
            return f"Great to meet you, {user_input}! Could you please provide your email address?"
        else:
            return "I'd love to know your name. Could you please tell me your full name?"
    
    def handle_contact_collection(self, user_input: str) -> str:
        """Handle contact information collection"""
        if '@' in user_input and self.input_validator.is_valid_email(user_input):
            st.session_state.candidate_data['email'] = user_input.strip()
            return "Thanks! Now, could you please share your phone number?"
        elif user_input.replace('-', '').replace(' ', '').replace('+', '').isdigit():
            st.session_state.candidate_data['phone'] = user_input.strip()
            st.session_state.current_stage = 'experience_collection'
            return "Perfect! Now, how many years of professional experience do you have?"
        else:
            if 'email' not in st.session_state.candidate_data:
                return "Please provide a valid email address (e.g., john@example.com)"
            else:
                return "Please provide a valid phone number"
    
    def handle_experience_collection(self, user_input: str) -> str:
        """Handle experience collection"""
        experience = self.input_validator.extract_years_experience(user_input)
        if experience is not None:
            st.session_state.candidate_data['experience'] = experience
            st.session_state.current_stage = 'position_collection'
            return "Great! What type of position are you interested in? (e.g., Software Engineer, Data Scientist, DevOps Engineer)"
        else:
            return "Could you please tell me how many years of experience you have? You can say something like '3 years' or 'I'm a fresh graduate'"
    
    def handle_position_collection(self, user_input: str) -> str:
        """Handle desired position collection"""
        st.session_state.candidate_data['desired_position'] = user_input.strip()
        st.session_state.current_stage = 'location_collection'
        return "Excellent! What's your current location or preferred work location?"
    
    def handle_location_collection(self, user_input: str) -> str:
        """Handle location collection"""
        st.session_state.candidate_data['location'] = user_input.strip()
        st.session_state.current_stage = 'tech_stack_collection'
        return """Perfect! Now for the technical part. Please tell me about your tech stack. 
        
What programming languages, frameworks, databases, and tools are you proficient in? 
(e.g., Python, React, PostgreSQL, Docker)"""
    
    def handle_tech_stack_collection(self, user_input: str) -> str:
        """Handle tech stack collection and generate questions"""
        tech_stack = self.tech_questions.parse_tech_stack(user_input)
        st.session_state.candidate_data['tech_stack'] = tech_stack
        
        # Generate technical questions
        questions = self.tech_questions.generate_questions(tech_stack)
        st.session_state.tech_questions_generated = questions
        st.session_state.current_question_index = 0
        st.session_state.current_stage = 'technical_assessment'
        
        if questions:
            return f"""Great! I see you're experienced with {', '.join(tech_stack)}. 
            
I've prepared {len(questions)} technical questions to assess your expertise. Let's start:

**Question 1:** {questions[0]['question']}

*Technology: {questions[0]['technology']}*"""
        else:
            st.session_state.current_stage = 'summary_review'
            return "Thank you! Let me prepare a summary of our conversation."
    
    def handle_technical_assessment(self, user_input: str) -> str:
        """Handle technical assessment questions"""
        questions = st.session_state.tech_questions_generated
        current_index = st.session_state.current_question_index
        
        # Store the answer
        if 'technical_answers' not in st.session_state.candidate_data:
            st.session_state.candidate_data['technical_answers'] = []
        
        st.session_state.candidate_data['technical_answers'].append({
            'question': questions[current_index]['question'],
            'technology': questions[current_index]['technology'],
            'answer': user_input,
            'timestamp': datetime.datetime.now().isoformat()
        })
        
        # Move to next question
        next_index = current_index + 1
        st.session_state.current_question_index = next_index
        
        if next_index < len(questions):
            return f"""Thank you for your answer! 

**Question {next_index + 1}:** {questions[next_index]['question']}

*Technology: {questions[next_index]['technology']}*"""
        else:
            st.session_state.current_stage = 'summary_review'
            return """Excellent! You've completed all the technical questions. 

Let me prepare a summary of our conversation for your review."""
    
    def handle_summary_review(self, user_input: str) -> str:
        """Handle summary review and completion"""
        candidate = st.session_state.candidate_data
        
        summary = f"""
## Interview Summary

### Personal Information
- **Name:** {candidate.get('name', 'N/A')}
- **Email:** {candidate.get('email', 'N/A')}
- **Phone:** {candidate.get('phone', 'N/A')}
- **Location:** {candidate.get('location', 'N/A')}

### Professional Information
- **Experience:** {candidate.get('experience', 'N/A')} years
- **Desired Position:** {candidate.get('desired_position', 'N/A')}
- **Tech Stack:** {', '.join(candidate.get('tech_stack', []))}

### Technical Assessment
- **Questions Answered:** {len(candidate.get('technical_answers', []))}
- **Technologies Assessed:** {', '.join(set([qa['technology'] for qa in candidate.get('technical_answers', [])]))}

### Next Steps
1. Our technical team will review your responses
2. You'll receive feedback within 2-3 business days
3. If selected, we'll schedule a technical interview
4. Final interview with the hiring manager

Thank you for your time! Is there anything you'd like to add or modify?
        """
        
        st.session_state.current_stage = 'completion'
        st.session_state.conversation_complete = True
        
        return summary
    
    def handle_fallback(self, user_input: str) -> str:
        """Handle unexpected inputs with fallback responses"""
        fallback_responses = [
            "I'm sorry, I didn't quite understand that. Could you please rephrase your response?",
            "Let me help you with that. Could you provide more details?",
            "I'm here to assist you with your job application. Could you please clarify your response?",
            "That's an interesting point! Could you elaborate a bit more?",
            "I want to make sure I understand correctly. Could you please rephrase that?"
        ]
        
        import random
        return random.choice(fallback_responses)
    
    def export_candidate_data(self):
        """Export candidate data as JSON"""
        candidate_data = st.session_state.candidate_data.copy()
        candidate_data['interview_date'] = datetime.datetime.now().isoformat()
        candidate_data['conversation_history'] = st.session_state.conversation_history
        
        # Create download
        json_data = json.dumps(candidate_data, indent=2, default=str)
        st.download_button(
            label="📥 Download Interview Data",
            data=json_data,
            file_name=f"interview_{candidate_data.get('name', 'candidate')}_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.json",
            mime="application/json"
        )
    
    def run(self):
        """Main application runner"""
        self.render_header()
        
        # Main content
        col1, col2 = st.columns([3, 1])
        
        with col1:
            if not st.session_state.conversation_started:
                self.render_welcome_screen()
            else:
                self.render_chat_interface()
        
        with col2:
            self.render_sidebar()
        
        # Footer
        st.markdown("---")
        st.markdown("**TalentScout** - Powered by AI | 🔒 GDPR Compliant | Made with ❤️ using Streamlit")

# Run the application
if __name__ == "__main__":
    app = HiringAssistantApp()
    app.run()
'''

# Create the main application file
with open('streamlit_app.py', 'w') as f:
    f.write(streamlit_app_code)

print("✅ Created streamlit_app.py - Main application file")