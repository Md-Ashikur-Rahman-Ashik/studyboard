import { VERSIONS } from "@studyboard/common";

import { t } from "../i18n";

import type { StudyBoardProps, UIAppState } from "../types";

const LibraryMenuBrowseButton = ({
  theme,
  id,
  libraryReturnUrl,
}: {
  libraryReturnUrl: StudyBoardProps["libraryReturnUrl"];
  theme: UIAppState["theme"];
  id: string;
}) => {
  if (!import.meta.env.VITE_APP_LIBRARY_URL) {
    return null;
  }

  const referrer =
    libraryReturnUrl || window.location.origin + window.location.pathname;
  return (
    <a
      className="library-menu-browse-button"
      href={`${import.meta.env.VITE_APP_LIBRARY_URL}?target=${
        window.name || "_blank"
      }&referrer=${referrer}&useHash=true&token=${id}&theme=${theme}&version=${
        VERSIONS.studyboardLibrary
      }`}
      target="_studyboard_libraries"
    >
      {t("labels.libraries")}
    </a>
  );
};

export default LibraryMenuBrowseButton;
