
import cv2
import os

def process_images():
    # Paths
    drawable_dir = r"C:\Users\hp\Desktop\AI_crop_recommendation\frontend_app\android\app\src\main\res\drawable"
    input_path = os.path.join(drawable_dir, "logo5.png")
    output_path = os.path.join(drawable_dir, "splash_logo_small.png")

    if not os.path.exists(input_path):
        print(f"Error: {input_path} not found.")
        return

    # Read image
    img = cv2.imread(input_path, cv2.IMREAD_UNCHANGED)
    if img is None:
        print("Error: Could not read image.")
        return

    print(f"Original dimensions: {img.shape}")

    # Resize for Splash Screen (e.g., width 200px equivalent, assuming standard density, maybe 400px is safe for modern screens)
    # The user screenshot showed it HUGE, so it must be high res. 
    # Let's resize to a fixed width of 400 pixels to be safe and manageable on screen.
    target_width = 400
    aspect_ratio = img.shape[0] / img.shape[1]
    target_height = int(target_width * aspect_ratio)

    resized_img = cv2.resize(img, (target_width, target_height), interpolation=cv2.INTER_AREA)
    cv2.imwrite(output_path, resized_img)
    print(f"Saved resized image to {output_path} ({target_width}x{target_height})")

if __name__ == "__main__":
    process_images()
