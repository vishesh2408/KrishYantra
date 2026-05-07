
import cv2
import numpy as np
import os

def create_motto_image():
    # Create a blank image with alpha channel (transparent)
    # Size: let's make it wide enough, e.g., 800x200
    width = 1000  # Increased width to prevent clipping
    height = 200
    img = np.zeros((height, width, 4), dtype=np.uint8)

    # Text settings
    text = "Smart Farming For Future"
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = 1.8  # Slightly reduced font scale
    thickness = 3
    color = (255, 255, 255, 255)  # White, fully opaque

    # Get text size
    (text_width, text_height), baseline = cv2.getTextSize(text, font, font_scale, thickness)

    # Calculate center position
    x = (width - text_width) // 2
    y = (height + text_height) // 2

    # Draw text
    cv2.putText(img, text, (x, y), font, font_scale, color, thickness, cv2.LINE_AA)

    # Save
    output_path = 'android/app/src/main/res/mipmap-xxhdpi/splash_motto.png'
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    cv2.imwrite(output_path, img)
    print(f"Created {output_path}")

if __name__ == "__main__":
    create_motto_image()
