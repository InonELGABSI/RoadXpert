import { renderBoxes } from "@/utils/renderBox";
import { renderFocus } from "@/utils/renderFocus";
import { renderVoiceMessage } from "@/utils/renderVoiceMessage";

export const alertsOnFrame = (
    canvasRef,
    boxes_data,
    scores_data,
    classes_data,
    ratios,
    labels,
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    isUserOnMove,
    voiceModes = {},
    getEnglishFromClassId = null
) => {
    renderBoxes(
      canvasRef,
      boxes_data,
      scores_data,
      classes_data,
      ratios,
      labels,
      isUserEnabledForBox,
      isUserEnabledForRoi
    );
    if (isUserOnMove()) {
      renderFocus(
        canvasRef,
        boxes_data,
        scores_data,
        classes_data,
        ratios,
        labels,
        isUserEnabledForFocus,
        isUserEnabledForRoi,
        isUserEnabledForVoice
      );
      renderVoiceMessage(
        canvasRef,
        boxes_data,
        scores_data,
        classes_data,
        ratios,
        labels,
        isUserEnabledForVoice,
        isUserEnabledForRoi,
        isUserEnabledForFocus,
        voiceModes,
        getEnglishFromClassId
      );
    }
};