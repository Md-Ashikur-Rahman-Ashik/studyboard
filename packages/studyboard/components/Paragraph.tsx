export const Paragraph = (props: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) => {
  return (
    <p className="studyboard__paragraph" style={props.style}>
      {props.children}
    </p>
  );
};
