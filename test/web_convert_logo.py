
import cv2
import numpy as np
import sys
import os

def convert():
    img_path = 'public/logo3.png'
    out_path = 'public/logo2.svg'
    
    if not os.path.exists(img_path):
        print(f"Error: {img_path} not found")
        return

    # Read image
    img = cv2.imread(img_path)
    if img is None:
        print(f"Error: Could not read {img_path}")
        return

    height, width = img.shape[:2]
    
    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Threshold
    # White leaf has high intensity (near 255).
    # Green background: R=16, G=185, B=129 -> Gray = 0.299*16 + 0.587*185 + 0.114*129 ≈ 5 + 108 + 14 = 127.
    # So threshold 200 is safe to pick white.
    _, thresh = cv2.threshold(gray, 200, 255, cv2.THRESH_BINARY)
    
    # Find contours
    # RETR_TREE retrieves all contours and creates a full family hierarchy list
    contours, hierarchy = cv2.findContours(thresh, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
    
    if not contours:
        print("Error: No contours found!")
        return
        
    path_data = ""
    min_area = width * height * 0.0005 # 0.05% area threshold
    
    count = 0
    for i, cnt in enumerate(contours):
        if cv2.contourArea(cnt) > min_area:
             # Check if it covers the whole image (border)
             x, y, w, h = cv2.boundingRect(cnt)
             if w > width*0.98 and h > height*0.98:
                 continue
                 
             epsilon = 0.002 * cv2.arcLength(cnt, True)
             approx = cv2.approxPolyDP(cnt, epsilon, True)
             
             path_data += "M"
             for point in approx:
                 px, py = point[0]
                 path_data += f" {px} {py}"
             path_data += " Z "
             count += 1
    
    if count == 0:
        print("Error: No valid contours after filtering!")
        return

    # Create SVG content with evenodd fill rule to handle holes
    svg_content = f'''<svg width="100" height="100" viewBox="0 0 {width} {height}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Generated from logo3.png -->
  <!-- Background -->
  <rect width="{width}" height="{height}" rx="{min(width, height)*0.25}" fill="#10B981" />
  
  <!-- Extracted Leaf Path -->
  <path 
    d="{path_data}" 
    fill="white" 
    fill-rule="evenodd"
  />
</svg>'''
    
    with open(out_path, 'w') as f:
        f.write(svg_content)
        
    print(f"Successfully created {out_path} from {count} contours. Size: {width}x{height}")

if __name__ == "__main__":
    convert()
