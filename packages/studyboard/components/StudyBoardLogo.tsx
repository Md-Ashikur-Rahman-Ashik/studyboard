import "./StudyBoardLogo.scss";

const LogoIcon = () => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="StudyBoardLogo-icon"
  >
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path
      d="M20 13.5c-2.5-1.6-5.2-2.2-8-2.2v14.4c2.8 0 5.5.6 8 2.2 2.5-1.6 5.2-2.2 8-2.2V11.3c-2.8 0-5.5.6-8 2.2Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M20 13.5v14.4"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

const LogoText = () => (
  <svg
    viewBox="0 0 230 44"
    xmlns="http://www.w3.org/2000/svg"
    className="StudyBoardLogo-text"
  >
    <text
      x="0"
      y="33"
      fill="currentColor"
      fontFamily="Virgil, Assistant, 'Segoe UI', sans-serif"
      fontSize="36"
      fontWeight="700"
      letterSpacing="-0.5"
    >
      StudyBoard
    </text>
  </svg>
);

type LogoSize = "mobile" | "xs" | "small" | "normal" | "large";

interface LogoProps {
  size?: LogoSize;
  withText?: boolean;
  style?: React.CSSProperties;
  /**
   * If true, the logo will not be wrapped in a Link component.
   * The link prop will be ignored as well.
   * It will merely be a plain div.
   */
  isNotLink?: boolean;
}

export const StudyBoardLogo = ({
  style,
  size = "small",
  withText,
}: LogoProps) => {
  return (
    <div className={`StudyBoardLogo is-${size}`} style={style}>
      <LogoIcon />
      {withText && <LogoText />}
    </div>
  );
};
