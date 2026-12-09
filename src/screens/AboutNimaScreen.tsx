import React from 'react';
import { Heart, Lock, Sparkles, Timer, Trash2 } from 'lucide-react';
import { NimaAppBar } from '../components/NimaAppBar';

interface AboutNimaScreenProps {
  onBack: () => void;
}

export const AboutNimaScreen: React.FC<AboutNimaScreenProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      <NimaAppBar title="About NIMA" showBack onBack={onBack} />

      <main className="flex-1 w-full max-w-md mx-auto px-[22px] pt-[18px] pb-7">
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-[#7B4DFF]/15 flex items-center justify-center">
            <Sparkles className="w-12 h-12 text-[#7B4DFF]" />
          </div>
          <h2 className="mt-4 text-[38px] font-black tracking-tight text-white">
            NIMA
          </h2>
          <p className="mt-1.5 text-[15px] leading-[1.4] font-bold text-white/70">
            Meet nearby. Say Hi. Merge. Leave no history.
          </p>
        </div>

        <div className="mt-6 space-y-3.5">
          <InfoCard
            icon={<Heart className="w-[22px] h-[22px] text-[#7B4DFF]" />}
            title="What is NIMA?"
            body="NIMA is a nearby-first social communication platform designed to help people connect with others who are physically nearby. Unlike traditional messaging apps, NIMA has no permanent friends, followers, contact lists, or endless chat history. Every connection begins with mutual consent and exists only for a limited time."
          />

          <InfoCard
            icon={<Lock className="w-[22px] h-[22px] text-[#7B4DFF]" />}
            title="Privacy First"
            body="Privacy is the foundation of NIMA. Conversations are temporary, Merges expire automatically, and users always control when they are discoverable. Once a Merge ends, all messages from that Merge are permanently removed."
          />
        </div>

        <SectionTitle text="How to Operate NIMA" />
        <div className="space-y-3.5">
          <StepCard
            number="1"
            title="Create Your Pulse"
            body="Take a profile picture using your front camera, choose a nickname, and complete your profile."
          />
          <StepCard
            number="2"
            title="Discover Nearby Pulses"
            body="Open the Nearby radar to discover other Pulses around you."
          />
          <StepCard
            number="3"
            title="Send a Hi"
            body="Tap a nearby Pulse and send a Hi request. The other person can Accept, Ghost Accept, Decline, or stay Silent for 5 minutes."
          />
          <StepCard
            number="4"
            title="Merge"
            body="When your Hi is accepted, both Pulses become Merged and can begin a private temporary conversation."
          />
          <StepCard
            number="5"
            title="Disconnect or Expire"
            body="A Merge can end automatically when the timer expires, or either Pulse can disconnect it manually."
          />
        </div>

        <SectionTitle text="About the Timer" />
        <div className="space-y-3.5">
          <InfoCard
            icon={<Timer className="w-[22px] h-[22px] text-[#7B4DFF]" />}
            title="Merge Timer"
            body="Every Merge has a countdown timer. The timer resets whenever either Pulse sends a message or stays active in the conversation. If the timer reaches zero, the Merge expires automatically."
          />
          <InfoCard
            icon={<Trash2 className="w-[22px] h-[22px] text-[#7B4DFF]" />}
            title="When the Timer Ends"
            body="When a Merge expires or is disconnected, every message is permanently deleted, the Merge disappears, and both Pulses must send a new Hi if they want to connect again."
          />
        </div>

        <SectionTitle text="NIMA Vocabulary" />
        <div className="space-y-3.5">
          <VocabularyCard
            word="Pulse"
            meaning="A NIMA user. Every person using NIMA is called a Pulse."
          />
          <VocabularyCard
            word="Nearby"
            meaning="The live radar area that discovers nearby Pulses available to connect."
          />
          <VocabularyCard
            word="Radar"
            meaning="The animated screen that displays nearby Pulses in real time."
          />
          <VocabularyCard
            word="Hi"
            meaning="A nearby connection request sent from one Pulse to another."
          />
          <VocabularyCard
            word="Ghost Accept"
            meaning="Accept a Hi while hiding your profile picture from that specific Pulse."
          />
          <VocabularyCard
            word="Merge"
            meaning="A temporary private connection between two Pulses."
          />
          <VocabularyCard
            word="Disconnect Merge"
            meaning="End a Merge manually before the timer expires. All messages from that Merge are permanently removed."
          />
          <VocabularyCard
            word="Ghost Mode"
            meaning="Become invisible on Nearby. While Ghost Mode is enabled, other Pulses cannot discover you or send you new Hi requests."
          />
          <VocabularyCard
            word="Temporary Conversation"
            meaning="Messages exchanged during an active Merge. They disappear when the Merge expires or is disconnected."
          />
        </div>

        <SectionTitle text="NIMA Privacy Rules" />
        <div className="bg-[#1E293B] rounded-[24px] border border-white/5 p-[18px] space-y-2">
          {[
            'No permanent chat history.',
            'No friend requests.',
            'No followers.',
            'No permanent contacts.',
            'No usernames to search.',
            'Nearby discovery only.',
            'Every Merge begins with mutual consent.',
            'Ghost Mode lets you disappear from Nearby.',
          ].map((rule) => (
            <div key={rule} className="flex items-start gap-2 text-sm text-white/75">
              <span className="text-[#7B4DFF] font-black text-base leading-none">
                •
              </span>
              <span className="leading-[1.35]">{rule}</span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-center text-[13px] font-bold text-white/60">
          Version 0.1
        </p>
      </main>
    </div>
  );
};

const SectionTitle: React.FC<{ text: string }> = ({ text }) => (
  <h3 className="mt-5 mb-2.5 pl-1 text-[22px] font-black text-white">
    {text}
  </h3>
);

const InfoCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  body: string;
}> = ({ icon, title, body }) => (
  <div className="bg-[#1E293B] rounded-[24px] border border-white/5 p-[18px] flex items-start gap-3.5">
    <div className="w-11 h-11 rounded-full bg-[#7B4DFF]/15 flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div>
      <h4 className="text-[17px] font-black text-white">{title}</h4>
      <p className="mt-1 text-sm leading-[1.4] text-white/70">{body}</p>
    </div>
  </div>
);

const StepCard: React.FC<{
  number: string;
  title: string;
  body: string;
}> = ({ number, title, body }) => (
  <div className="bg-[#1E293B] rounded-[24px] border border-white/5 p-[18px] flex items-start gap-3.5">
    <div className="w-11 h-11 rounded-full bg-[#7B4DFF] flex items-center justify-center text-white font-black shrink-0">
      {number}
    </div>
    <div>
      <h4 className="text-[17px] font-black text-white">{title}</h4>
      <p className="mt-1 text-sm leading-[1.4] text-white/70">{body}</p>
    </div>
  </div>
);

const VocabularyCard: React.FC<{ word: string; meaning: string }> = ({
  word,
  meaning,
}) => (
  <div className="bg-[#1E293B] rounded-[24px] border border-white/5 p-[18px]">
    <h4 className="text-[17px] font-black text-white">{word}</h4>
    <p className="mt-1 text-sm leading-[1.4] text-white/70">{meaning}</p>
  </div>
);
