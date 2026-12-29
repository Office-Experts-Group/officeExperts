// app/services/copilot/(components)/CopilotHeroMobile.jsx
// Phone version of the Copilot hero: a chat. Each request slides in from the
// right, Copilot's dots bounce, then the answer deals itself out line by line.
// Server component: no JavaScript is shipped and there are no images to load.
// Timing lives in styles/copilotHeroMobile.module.scss.

// Stage, bubbles and keyframes
import styles from "@/styles/copilotHeroMobile.module.scss";

// In the same order as the captions
const chats = [
  {
    app: "Word",
    ask: "Draft a proposal for Harbour Cafe",
    title: "Proposal drafted",
    lines: ["In your brand template", "Scope, timeline and pricing", "Ready for your review"],
  },
  {
    app: "Excel",
    ask: "How did sales track this quarter?",
    title: "Sales are up 18%",
    lines: ["January $42k", "March $56k", "Catering drove the growth"],
  },
  {
    app: "Outlook",
    ask: "Catch me up on this email thread",
    title: "14 emails, summed up",
    lines: ["Budget approved at $18,500", "Install moved to 12 February", "Draft reply ready"],
  },
  {
    app: "Teams",
    ask: "What did we decide in the meeting?",
    title: "Meeting recap",
    lines: ["Intranet launches in March", "Priya sends the page list", "Tom books staff training"],
  },
  {
    app: "Power Platform",
    ask: "Build a flow for new enquiries",
    title: "Flow ready to test",
    lines: ["Web form is submitted", "Saved to SharePoint", "Sales told in Teams"],
  },
];

const CopilotHeroMobile = () => (
  <div className={styles.phone}>
    {/* Decorative: the captions underneath carry the meaning */}
    <div className={styles.scene} aria-hidden="true">
      {chats.map((chat, i) => (
        // --i gives each chat its own fifth of the loop
        <div key={chat.app} className={styles.chat} style={{ "--i": i }}>
          <span className={styles.app}>Copilot in {chat.app}</span>
          <span className={styles.ask}>{chat.ask}</span>
          <span className={styles.dots}>
            <i />
            <i />
            <i />
          </span>
          <div className={styles.answer}>
            <span>{chat.title}</span>
            {chat.lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Pause without JavaScript (WCAG 2.2.2): CSS reads the checked state */}
    <label className={styles.toggle}>
      <input type="checkbox" className={styles.pause} />
      <span className={styles.hidden}>Pause animation</span>
    </label>
  </div>
);

export default CopilotHeroMobile;
