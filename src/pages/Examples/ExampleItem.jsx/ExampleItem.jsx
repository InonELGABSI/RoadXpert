import React, { useEffect, useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { detectVideo } from "@/utils/detect";
import { Button } from "@/components/ui/button";

const ExampleItem = ({ name, model, videoSrc }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [modelWorking, setModelWorking] = useState(false);
    const activeDetectionRef = useRef(false);

    useEffect(() => {
        activeDetectionRef.current = modelWorking;
        if (modelWorking && videoRef.current) {
            videoRef.current.play();
            detectVideo(
                videoRef.current,
                model,
                canvasRef.current,
                activeDetectionRef
            );
        }
    }, [modelWorking, model]);

    const handleVideoClick = () => {
        if (videoRef.current) {
            videoRef.current.play();
        }
    };

    return (
        <>
            <div className="flex items-center justify-between p-2">
                <div className="text-xl">{name}</div>
                <Switch
                    id="default"
                    checked={modelWorking}
                    onCheckedChange={(checked) => setModelWorking(checked)}
                />
            </div>
            <div className="relative mb-12">
                <div>
                    <video
                        muted
                        playsInline
                        webkit-playsinline="true"
                        style={{
                            width: "100%",
                            height: "auto",
                            objectFit: "cover",
                            borderRadius: "8px",
                        }}
                        ref={videoRef}
                        src={videoSrc}
                        onClick={handleVideoClick}
                    />
                    <canvas
                        ref={canvasRef}
                        width={model.inputShape[1]}
                        height={model.inputShape[2]}
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            pointerEvents: "none",
                            borderRadius: "8px",
                        }}
                    />
                </div>
            </div>
        </>
    );
};

export default ExampleItem;
