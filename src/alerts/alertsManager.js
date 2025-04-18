import { renderBoxes } from "@/utils/renderBox";
import { renderFocus } from "@/utils/renderFocus";
import { renderVoiceMessage } from "@/utils/renderVoiceMessage";
import { isUserOnMove } from "./userState";

export const alertsOnFrame = (
    canvasRef,
    boxes_data,
    scores_data,
    classes_data,
    ratios,
    labels) => {
            // Render boxes on the canvas
            renderBoxes(
              canvasRef,
              boxes_data,
              scores_data,
              classes_data,
              ratios,
              labels
            );
            if (isUserOnMove())
            {
              renderFocus(
                canvasRef,
                boxes_data,
                scores_data,
                classes_data,
                ratios,
                labels
              );
          
              renderVoiceMessage(
                canvasRef,
                boxes_data,
                scores_data,
                classes_data,
                ratios,
                labels
              );
            }
}