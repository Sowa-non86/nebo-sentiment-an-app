"""
UTAURA - AI Mental Health Companion
Beautiful, Modern Chat Interface with Voice Synthesis
"""

import customtkinter as ctk
import pygame
import os
import sys
import threading
import time
from voice.engine import TherapistVoiceEngine

# Initialize pygame for audio
pygame.mixer.init()

class UTAURAApp(ctk.CTk):
    """Stylish, modern UTAURA chat interface with animations"""
    
    # Modern color palette
    COLORS = {
        "bg_primary": "#0A0E27",      # Deep space blue
        "bg_secondary": "#1A1F3A",    # Lighter space blue
        "bg_chat": "#141829",         # Chat background
        "accent": "#6C5CE7",          # Purple accent
        "accent_hover": "#5B4BC7",    # Darker purple
        "user_msg": "#4834DF",        # User message blue
        "ai_msg": "#2C2E43",          # AI message dark
        "text_primary": "#FFFFFF",    # White text
        "text_secondary": "#A0A4B8",  # Gray text
        "success": "#00D9A3",         # Green
        "warning": "#FFA502",         # Orange
        "listening": "#FF6B81",       # Pink for listening animation
    }
    
    def __init__(self):
        super().__init__()
        
        # Window setup
        self.title("UTAURA - Your AI Mental Health Companion")
        self.geometry("1000x700")
        self.minsize(900, 600)
        
        # Set theme
        ctk.set_appearance_mode("dark")
        
        # Voice engine
        self.engine = TherapistVoiceEngine()
        self.current_audio_path = None
        self.is_listening = False
        self.greeting_played = False
        self._is_playing_audio = False
        
        # Configure window
        self.configure(fg_color=self.COLORS["bg_primary"])
        
        # Build UI
        self._build_header()
        self._build_main_area()
        self._build_input_area()
        
        # Initialize engine
        self._initialize_engine()

    def _cleanup_audio_file(self, path: str | None):
        if not path:
            return
        try:
            if os.path.exists(path):
                os.remove(path)
        except Exception:
            # Best-effort cleanup (Windows may lock file briefly)
            pass
        
    def _build_header(self):
        """Build the stylish header with UTAURA branding"""
        header = ctk.CTkFrame(self, fg_color=self.COLORS["bg_secondary"], height=100, corner_radius=0)
        header.pack(fill="x", padx=0, pady=0)
        header.pack_propagate(False)
        
        # Logo and title container
        title_container = ctk.CTkFrame(header, fg_color="transparent")
        title_container.pack(side="left", padx=30, pady=20)
        
        # UTAURA title with glow effect
        title = ctk.CTkLabel(
            title_container,
            text="🌟 UTAURA",
            font=ctk.CTkFont(family="Segoe UI", size=36, weight="bold"),
            text_color=self.COLORS["accent"]
        )
        title.pack(anchor="w")
        
        subtitle = ctk.CTkLabel(
            title_container,
            text="Your AI Mental Health Companion • Powered by Emotional AI",
            font=ctk.CTkFont(family="Segoe UI", size=13),
            text_color=self.COLORS["text_secondary"]
        )
        subtitle.pack(anchor="w")
        
        # Voice selector (right side)
        voice_container = ctk.CTkFrame(header, fg_color="transparent")
        voice_container.pack(side="right", padx=30, pady=20)
        
        voice_label = ctk.CTkLabel(
            voice_container,
            text="Select Voice:",
            font=ctk.CTkFont(family="Segoe UI", size=12),
            text_color=self.COLORS["text_secondary"]
        )
        voice_label.pack(pady=(0, 8))
        
        # Voice buttons in a horizontal frame
        voice_buttons = ctk.CTkFrame(voice_container, fg_color="transparent")
        voice_buttons.pack()
        
        self.female_btn = ctk.CTkButton(
            voice_buttons,
            text="👩 Female",
            width=100,
            height=36,
            font=ctk.CTkFont(family="Segoe UI", size=13, weight="bold"),
            fg_color=self.COLORS["accent"],
            hover_color=self.COLORS["accent_hover"],
            corner_radius=8,
            command=lambda: self._switch_voice("female")
        )
        self.female_btn.pack(side="left", padx=5)
        
        self.male_btn = ctk.CTkButton(
            voice_buttons,
            text="👨 Male",
            width=100,
            height=36,
            font=ctk.CTkFont(family="Segoe UI", size=13, weight="bold"),
            fg_color=self.COLORS["bg_chat"],
            hover_color=self.COLORS["accent_hover"],
            corner_radius=8,
            command=lambda: self._switch_voice("male")
        )
        self.male_btn.pack(side="left", padx=5)
        
        # Mode selector
        mode_label = ctk.CTkLabel(
            voice_container,
            text="Mode:",
            font=ctk.CTkFont(family="Segoe UI", size=12),
            text_color=self.COLORS["text_secondary"]
        )
        mode_label.pack(pady=(12, 6))
        
        self.mode_segment = ctk.CTkSegmentedButton(
            voice_container,
            values=["Premium", "Fast", "Expressive"],
            command=self._switch_mode,
            fg_color=self.COLORS["bg_chat"],
            selected_color=self.COLORS["accent"],
            unselected_color=self.COLORS["bg_primary"],
            text_color=self.COLORS["text_primary"]
        )
        self.mode_segment.pack()
        self.mode_segment.set("Premium")
        
    def _build_main_area(self):
        """Build the main chat display area"""
        main_frame = ctk.CTkFrame(self, fg_color=self.COLORS["bg_primary"])
        main_frame.pack(fill="both", expand=True, padx=20, pady=(0, 10))
        
        # Chat display (scrollable)
        self.chat_display = ctk.CTkScrollableFrame(
            main_frame,
            fg_color=self.COLORS["bg_chat"],
            corner_radius=16,
            border_width=0
        )
        self.chat_display.pack(fill="both", expand=True, padx=10, pady=10)
        
        # Status indicator
        self.status_frame = ctk.CTkFrame(
            main_frame,
            fg_color="transparent",
            height=40
        )
        self.status_frame.pack(fill="x", padx=10, pady=(0, 5))
        self.status_frame.pack_propagate(False)
        
        self.status_label = ctk.CTkLabel(
            self.status_frame,
            text="● Initializing UTAURA...",
            font=ctk.CTkFont(family="Segoe UI", size=12),
            text_color=self.COLORS["warning"]
        )
        self.status_label.pack(side="left", padx=10)
        
        # Listening animation indicator
        self.listening_indicator = ctk.CTkLabel(
            self.status_frame,
            text="",
            font=ctk.CTkFont(family="Segoe UI", size=12),
            text_color=self.COLORS["listening"]
        )
        self.listening_indicator.pack(side="right", padx=10)
        
    def _build_input_area(self):
        """Build the modern input area with controls"""
        input_container = ctk.CTkFrame(self, fg_color=self.COLORS["bg_secondary"], height=120)
        input_container.pack(fill="x", padx=20, pady=(0, 20))
        input_container.pack_propagate(False)
        
        # Input frame
        input_frame = ctk.CTkFrame(input_container, fg_color="transparent")
        input_frame.pack(fill="both", expand=True, padx=15, pady=15)
        
        # Text input
        input_row = ctk.CTkFrame(input_frame, fg_color="transparent")
        input_row.pack(fill="x", pady=(0, 10))
        
        self.input_entry = ctk.CTkEntry(
            input_row,
            placeholder_text="Tell me what's on your mind... 💭",
            font=ctk.CTkFont(family="Segoe UI", size=14),
            height=45,
            fg_color=self.COLORS["bg_chat"],
            border_color=self.COLORS["accent"],
            border_width=2,
            corner_radius=12
        )
        self.input_entry.pack(side="left", fill="x", expand=True, padx=(0, 10))
        self.input_entry.bind("<Return>", lambda e: self._send_message())
        self.input_entry.bind("<KeyPress>", lambda e: self._on_typing())
        
        # Send button
        self.send_btn = ctk.CTkButton(
            input_row,
            text="Send ✨",
            width=120,
            height=45,
            font=ctk.CTkFont(family="Segoe UI", size=14, weight="bold"),
            fg_color=self.COLORS["accent"],
            hover_color=self.COLORS["accent_hover"],
            corner_radius=12,
            command=self._send_message
        )
        self.send_btn.pack(side="right")
        
        # Control buttons
        controls_frame = ctk.CTkFrame(input_frame, fg_color="transparent")
        controls_frame.pack(fill="x")
        
        self.play_btn = ctk.CTkButton(
            controls_frame,
            text="▶ Play Response",
            width=140,
            height=32,
            font=ctk.CTkFont(family="Segoe UI", size=12),
            fg_color=self.COLORS["success"],
            hover_color="#00B886",
            corner_radius=8,
            command=self._play_audio
        )
        self.play_btn.pack(side="left", padx=5)
        
        self.stop_btn = ctk.CTkButton(
            controls_frame,
            text="⏹ Stop",
            width=100,
            height=32,
            font=ctk.CTkFont(family="Segoe UI", size=12),
            fg_color=self.COLORS["warning"],
            hover_color="#E69500",
            corner_radius=8,
            command=self._stop_audio
        )
        self.stop_btn.pack(side="left", padx=5)
        
        self.clear_btn = ctk.CTkButton(
            controls_frame,
            text="🗑 Clear Chat",
            width=120,
            height=32,
            font=ctk.CTkFont(family="Segoe UI", size=12),
            fg_color=self.COLORS["bg_chat"],
            hover_color=self.COLORS["bg_primary"],
            corner_radius=8,
            command=self._clear_chat
        )
        self.clear_btn.pack(side="left", padx=5)
        
    def _initialize_engine(self):
        """Initialize UTAURA voice engine"""
        def on_loaded(success):
            if success:
                self._update_status("● UTAURA is online and ready!", self.COLORS["success"])
                self.engine.set_voice("female")  # Default to female
                self._update_voice_buttons("female")
                
                # Play greeting
                self._play_greeting()
            else:
                self._update_status("● Failed to connect to UTAURA", self.COLORS["warning"])
        
        self.engine.load_model(on_loaded)
    
    def _play_greeting(self):
        """Play UTAURA's greeting message"""
        if self.greeting_played:
            return
        
        self.greeting_played = True
        
        # Add greeting to chat
        self._add_system_message("UTAURA is starting up...")
        
        def on_greeting_ready(success, response_text, audio_path):
            if success:
                self._add_ai_message("Hey! I'm UTAURA 🌟", "neutral")
                self._add_ai_message("I'm here to help you. Tell me what's up! 💙", "neutral")
                
                if audio_path:
                    self.current_audio_path = audio_path
                    # Auto-play greeting
                    time.sleep(0.5)
                    self._play_audio()
        
        # Generate greeting voice
        greeting_text = "Hey! I'm UTAURA. I'm here to help you. Tell me what's up!"
        self.engine.generate_voice(greeting_text, lambda ok, path: on_greeting_ready(ok, greeting_text, path))
    
    def _switch_voice(self, voice_type: str):
        """Switch between male and female voice"""
        self.engine.set_voice(voice_type)
        self._update_voice_buttons(voice_type)
        self._update_status(f"● Voice switched to {voice_type.capitalize()}", self.COLORS["success"])

    def _switch_mode(self, value: str):
        """Switch TTS mode between Premium (ElevenLabs), Fast (Edge), and Expressive (Bark)."""
        backend_map = {
            "Premium": "elevenlabs",
            "Fast": "edge",
            "Expressive": "bark"
        }
        backend = backend_map.get(value, "elevenlabs")
        self.engine.set_backend(backend)
        self._update_status(f"● Mode: {value}", self.COLORS["success"])
    
    def _update_voice_buttons(self, selected: str):
        """Update voice button styling"""
        if selected == "female":
            self.female_btn.configure(fg_color=self.COLORS["accent"])
            self.male_btn.configure(fg_color=self.COLORS["bg_chat"])
        else:
            self.male_btn.configure(fg_color=self.COLORS["accent"])
            self.female_btn.configure(fg_color=self.COLORS["bg_chat"])
    
    def _on_typing(self):
        """Handle typing animation"""
        if not self.is_listening:
            self.is_listening = True
            self._animate_listening()
    
    def _animate_listening(self):
        """Smooth listening animation"""
        animations = ["🎤", "🎤 ●", "🎤 ● ●", "🎤 ● ● ●"]
        
        def animate(index=0):
            if self.is_listening and index < len(animations) * 3:
                self.listening_indicator.configure(text=f"{animations[index % len(animations)]} Listening...")
                self.after(150, lambda: animate(index + 1))
            else:
                self.is_listening = False
                self.listening_indicator.configure(text="")
        
        animate()
    
    def _send_message(self):
        """Send user message and get UTAURA's response"""
        message = self.input_entry.get().strip()
        if not message:
            return
        
        # Stop listening animation
        self.is_listening = False
        
        # Clear input
        self.input_entry.delete(0, "end")
        
        # Add user message to chat
        self._add_user_message(message)
        
        # Show processing
        self._update_status("● UTAURA is thinking...", self.COLORS["accent"])
        
        # Get UTAURA's response
        def on_response(success, response_text, audio_path):
            if success:
                # Detect emotion from response (simple check)
                emotion = "neutral"
                if any(word in response_text.lower() for word in ["wonderful", "happy", "great", "amazing"]):
                    emotion = "happy"
                elif any(word in response_text.lower() for word in ["struggling", "tough", "sorry"]):
                    emotion = "depressed"
                elif any(word in response_text.lower() for word in ["worry", "concern", "anxious"]):
                    emotion = "anxious"
                
                self._add_ai_message(response_text, emotion)
                
                if audio_path:
                    # Clean up any previous temp audio file
                    if (self.current_audio_path and (self.current_audio_path != audio_path)
                            and not self._is_playing_audio):
                        self._cleanup_audio_file(self.current_audio_path)
                    self.current_audio_path = audio_path
                    # Auto-play response
                    time.sleep(0.3)
                    self._play_audio()
                
                self._update_status("● Ready for your message", self.COLORS["success"])
            else:
                self._add_system_message("⚠️ Failed to generate response. Please try again.")
                self._update_status("● Ready", self.COLORS["warning"])
        
        self.engine.chat(message, on_response)
    
    def _add_user_message(self, text: str):
        """Add user message to chat with stylish bubble"""
        msg_frame = ctk.CTkFrame(self.chat_display, fg_color="transparent")
        msg_frame.pack(fill="x", pady=8, padx=15)
        
        # Right-aligned container
        bubble_container = ctk.CTkFrame(msg_frame, fg_color="transparent")
        bubble_container.pack(side="right")
        
        bubble = ctk.CTkFrame(
            bubble_container,
            fg_color=self.COLORS["user_msg"],
            corner_radius=16
        )
        bubble.pack(side="right", padx=5)
        
        label = ctk.CTkLabel(
            bubble,
            text=text,
            font=ctk.CTkFont(family="Segoe UI", size=13),
            text_color=self.COLORS["text_primary"],
            wraplength=500,
            justify="left"
        )
        label.pack(padx=15, pady=12)
        
        # Scroll to bottom
        self.chat_display._parent_canvas.yview_moveto(1.0)
    
    def _add_ai_message(self, text: str, emotion: str):
        """Add UTAURA message to chat with emotion indicator"""
        msg_frame = ctk.CTkFrame(self.chat_display, fg_color="transparent")
        msg_frame.pack(fill="x", pady=8, padx=15)
        
        # Left-aligned container
        bubble_container = ctk.CTkFrame(msg_frame, fg_color="transparent")
        bubble_container.pack(side="left")
        
        # Avatar
        avatar = ctk.CTkLabel(
            bubble_container,
            text="🌟",
            font=ctk.CTkFont(size=20)
        )
        avatar.pack(side="left", padx=(0, 10))
        
        # Message bubble
        bubble = ctk.CTkFrame(
            bubble_container,
            fg_color=self.COLORS["ai_msg"],
            corner_radius=16
        )
        bubble.pack(side="left")
        
        # Emotion indicator
        emotion_emojis = {
            "happy": "😊",
            "depressed": "💔",
            "anxious": "😰",
            "angry": "😠",
            "neutral": "💙"
        }
        
        header = ctk.CTkFrame(bubble, fg_color="transparent")
        header.pack(fill="x", padx=15, pady=(10, 0))
        
        name_label = ctk.CTkLabel(
            header,
            text=f"UTAURA {emotion_emojis.get(emotion, '💙')}",
            font=ctk.CTkFont(family="Segoe UI", size=11, weight="bold"),
            text_color=self.COLORS["accent"]
        )
        name_label.pack(side="left")
        
        # Message text
        label = ctk.CTkLabel(
            bubble,
            text=text,
            font=ctk.CTkFont(family="Segoe UI", size=13),
            text_color=self.COLORS["text_primary"],
            wraplength=500,
            justify="left"
        )
        label.pack(padx=15, pady=(5, 12))
        
        # Scroll to bottom
        self.chat_display._parent_canvas.yview_moveto(1.0)
    
    def _add_system_message(self, text: str):
        """Add system message (gray, centered)"""
        msg_frame = ctk.CTkFrame(self.chat_display, fg_color="transparent")
        msg_frame.pack(fill="x", pady=5)
        
        label = ctk.CTkLabel(
            msg_frame,
            text=text,
            font=ctk.CTkFont(family="Segoe UI", size=11, slant="italic"),
            text_color=self.COLORS["text_secondary"]
        )
        label.pack()
        
        self.chat_display._parent_canvas.yview_moveto(1.0)
    
    def _update_status(self, text: str, color: str):
        """Update status indicator"""
        self.status_label.configure(text=text, text_color=color)
    
    def _play_audio(self):
        """Play the current response audio"""
        if not self.current_audio_path or not os.path.exists(self.current_audio_path):
            return
        
        def play():
            try:
                self._is_playing_audio = True
                pygame.mixer.music.load(self.current_audio_path)
                pygame.mixer.music.play()
                self._update_status("🔊 Playing response...", self.COLORS["accent"])
                
                # Wait for playback to finish
                while pygame.mixer.music.get_busy():
                    time.sleep(0.1)

                # Ensure mixer releases file handle before delete
                try:
                    pygame.mixer.music.stop()
                    if hasattr(pygame.mixer.music, "unload"):
                        pygame.mixer.music.unload()
                except Exception:
                    pass

                # Delete the audio immediately after playback
                self._cleanup_audio_file(self.current_audio_path)
                self.current_audio_path = None
                
                self._update_status("● Ready for your message", self.COLORS["success"])
            except Exception as e:
                print(f"Playback error: {e}")
            finally:
                self._is_playing_audio = False
        
        thread = threading.Thread(target=play, daemon=True)
        thread.start()
    
    def _stop_audio(self):
        """Stop audio playback"""
        try:
            pygame.mixer.music.stop()
            if hasattr(pygame.mixer.music, "unload"):
                try:
                    pygame.mixer.music.unload()
                except Exception:
                    pass
            self._update_status("● Playback stopped", self.COLORS["warning"])
            # Delete current audio immediately on stop
            self._cleanup_audio_file(self.current_audio_path)
            self.current_audio_path = None
        except:
            pass
    
    def _clear_chat(self):
        """Clear the chat history"""
        # Stop and delete any pending audio
        self._stop_audio()
        for widget in self.chat_display.winfo_children():
            widget.destroy()
        self._add_system_message("Chat cleared. How can I help you today?")


def main():
    """Launch UTAURA"""
    app = UTAURAApp()
    app.mainloop()


if __name__ == "__main__":
    main()
