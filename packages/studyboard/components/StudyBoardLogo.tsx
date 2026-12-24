import "./StudyBoardLogo.scss";

const LOGO_FILE_NAME = "studyboard.png";

const getLogoUrl = () => {
  const baseUrl =
    import.meta.env.BASE_URL ||
    (typeof window !== "undefined"
      ? Array.isArray(window.STUDYBOARD_ASSET_PATH)
        ? window.STUDYBOARD_ASSET_PATH[0]
        : window.STUDYBOARD_ASSET_PATH
      : undefined);

  if (!baseUrl) {
    return LOGO_FILE_NAME;
  }

  return `${baseUrl.replace(/\/+$/, "")}/${LOGO_FILE_NAME}`;
};

const LogoIcon = ({ alt }: { alt: string }) => (
  <img
    src={getLogoUrl()}
    alt={alt}
    width={1024}
    height={1024}
    draggable={false}
    className="StudyBoardLogo-icon"
  />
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
      <LogoIcon alt={withText ? "" : "StudyBoard"} />
      {withText && <LogoText />}
    </div>
  );
};
