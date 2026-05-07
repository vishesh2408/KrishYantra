
import cv2
import numpy as np

def check_text_fit():
    text = "Smart Farming For Future"
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = 1.8
    thickness = 3
    
    (text_width, text_height), baseline = cv2.getTextSize(text, font, font_scale, thickness)
    print(f"Text Width: {text_width}")
    print(f"Canvas Width: 1000")
    
    if text_width > 1000:
        print("ALERT: Text is wider than canvas!")
    else:
        print(f"Margin: {(1000 - text_width) / 2} pixels on each side.")

if __name__ == "__main__":
    check_text_fit()
