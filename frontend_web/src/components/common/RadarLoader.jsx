import React from 'react';
import { Leaf } from 'lucide-react';

const RadarLoader = () => {
    return (
        <div className="flex flex-col items-center justify-center space-y-8 py-12">
            <style>
                {`
                .loader {
                  position: relative;
                  width: 150px;
                  height: 150px;
                  background: #059669;
                  border-radius: 50%;
                  box-shadow: inset 0px 0px 15px rgba(0,0,0,0.1), 0 10px 25px -5px rgba(5, 150, 105, 0.3);
                  border: 4px solid white;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  overflow: hidden;
                }

                .loader::before {
                  content: "";
                  position: absolute;
                  inset: 20px;
                  background: transparent;
                  border: 1px solid rgba(255, 255, 255, 0.3);
                  border-radius: 50%;
                }

                .loader::after {
                  content: "";
                  position: absolute;
                  width: 50px;
                  height: 50px;
                  border-radius: 50%;
                  border: 1px solid rgba(255, 255, 255, 0.3);
                }

                .loader span {
                  position: absolute;
                  top: 50%;
                  left: 50%;
                  width: 100%;
                  height: 100%;
                  background: transparent;
                  transform-origin: top left;
                  animation: radarRotate 2s linear infinite;
                  box-shadow: -40px -60px 20px -40px rgba(255, 255, 255, 0.6);
                  border-top: 2px solid rgba(255, 255, 255, 0.8);
                }

                .dot {
                  width: 6px;
                  height: 6px;
                  position: absolute;
                  border-radius: 50%;
                  background: white;
                  top: 0;
                  left: 0;
                  box-shadow: 0 0 10px white;
                  opacity: 0;
                }

                .dot {
                  animation: fly 3s linear infinite;
                }

                #dot-1 {
                  --v-t: 100px;
                  --v-l: 140px;
                  --v-e-t: 130px;
                  --v-e-l: 20px;
                  animation-delay: 0.2s;
                }

                #dot-2 {
                  --v-t: 100px;
                  --v-l: 0px;
                  --v-e-t: -3px;
                  --v-e-l: 90px;
                  animation-delay: 0.9s;
                }

                #dot-3 {
                  --v-t: 100px;
                  --v-l: 105px;
                  --v-e-t: 18px;
                  --v-e-l: 18px;
                  animation-delay: 1.4s;
                }

                #dot-4 {
                  --v-t: 110px;
                  --v-l: 150px;
                  --v-e-t: 140px;
                  --v-e-l: 30px;
                  animation-delay: 2s;
                }

                #dot-5 {
                  --v-t: -5px;
                  --v-l: 85px;
                  --v-e-t: 125px;
                  --v-e-l: 120px;
                  animation-delay: 2.5s;
                }

                @keyframes radarRotate {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }

                @keyframes fly {
                  0% {
                    top: var(--v-t);
                    left: var(--v-l);
                    opacity: 0;
                  }
                  10% {
                    opacity: 1;
                  }
                  90% {
                    opacity: 1;
                  }
                  100% {
                    top: var(--v-e-t);
                    left: var(--v-e-l);
                    opacity: 0;
                  }
                }
                `}
            </style>

            <div className="loader">
                <span></span>
                <div id="dot-1" className="dot"></div>
                <div id="dot-2" className="dot"></div>
                <div id="dot-3" className="dot"></div>
                <div id="dot-4" className="dot"></div>
                <div id="dot-5" className="dot"></div>
            </div>

            <div className="flex items-center gap-3">
                <div className="bg-emerald-600 p-2 rounded-xl shadow-lg shadow-emerald-100">
                    <Leaf className="text-white" size={20} />
                </div>
                <h2 className="text-2xl font-black tracking-tight text-slate-800">
                    Krish<span className="text-emerald-600">Yantra</span>
                </h2>
            </div>
        </div>
    );
};

export default RadarLoader;
