import { Tooltip } from "@studyboard/studyboard/components/Tooltip";
import { shield } from "@studyboard/studyboard/components/icons";
import { useI18n } from "@studyboard/studyboard/i18n";

export const EncryptedIcon = () => {
  const { t } = useI18n();

  return (
    <div className="encrypted-icon tooltip" aria-label={t("encrypted.link")}>
      <Tooltip label={t("encrypted.tooltip")} long={true}>
        {shield}
      </Tooltip>
    </div>
  );
};
