
import cv2
import numpy as np
import os

def create_adaptive_foreground():
    # Paths
    project_root = r"C:\Users\hp\Desktop\AI_crop_recommendation\frontend_app"
    input_path = os.path.join(project_root, "android", "app", "src", "main", "res", "drawable", "logo5.png")
    output_path = os.path.join(project_root, "android", "app", "src", "main", "res", "drawable", "ic_foreground_padded.png")

    if not os.path.exists(input_path):
        print(f"Error: {input_path} not found.")
        return

    # Read image (unchanged to keep alpha)
    img = cv2.imread(input_path, cv2.IMREAD_UNCHANGED)
    if img is None:
        print("Error: Could not read image.")
        return

    # Current dimensions
    h, w = img.shape[:2]
    
    # Target canvas size (square) - usually 108dp. For xxxhdpi approx 432px.
    # We want the content to be within the inner 72dp (approx 66% of size).
    # Let's define canvas size based on input or fixed.
    # To be safe, let's create a canvas that is significantly larger than the logo content.
    
    # Let's say we want the logo to be 60% of the canvas width.
    # new_logo_width = 0.6 * canvas_width
    # or canvas_width = logo_width / 0.6
    
    # Let's perform a resize of the logo to a fixed "nice" size for the icon, then place in canvas.
    target_logo_size = 260 # px
    scale = target_logo_size / max(h, w)
    
    new_w = int(w * scale)
    new_h = int(h * scale)
    
    resized_img = cv2.resize(img, (new_w, new_h), interpolation=cv2.INTER_AREA)
    
    # Canvas size: 432x432 (standard Android adaptive icon foreground for high density)
    canvas_size = 432
    canvas = np.zeros((canvas_size, canvas_size, 4), dtype=np.uint8)
    
    # Center position
    x_offset = (canvas_size - new_w) // 2
    y_offset = (canvas_size - new_h) // 2
    
    # Overlay - ensuring alpha blending if needed, but since canvas is transparent 0,0,0,0, we can just direct copy if simple
    # But usually smart to use alpha composition just in case.
    # Since background is empty, direct assignment of non-transparent pixels works.
    
    # Actually, direct assignment for the ROI:
    # canvas[y:y+h, x:x+w] = resized_img
    # This works perfectly if canvas is initialized to zeros.
    
    canvas[y_offset:y_offset+new_h, x_offset:x_offset+new_w] = resized_img
    
    # Save foreground for adaptive icon
    cv2.imwrite(output_path, canvas)
    print(f"Saved padded foreground icon to {output_path}")

    # Generate legacy icons (square and round) with padding
    # For xxhdpi, standard size is 144x144. Let's use 192x192 (xxxhdpi) for better quality or keep 432 and let Android scale (though huge).
    # Let's resize the padded canvas to 144x144 or 192x192 for legacy usage.
    legacy_size = 192
    legacy_icon = cv2.resize(canvas, (legacy_size, legacy_size), interpolation=cv2.INTER_AREA)
    
    legacy_path = os.path.join(project_root, "android", "app", "src", "main", "res", "mipmap-xxhdpi", "ic_launcher.png")
    cv2.imwrite(legacy_path, legacy_icon)
    print(f"Saved legacy icon to {legacy_path}")

    # For round icon, technically we should mask it to a circle, but legacy round icons are often just the same or pre-masked.
    # If we just save the square padded icon as round, it will be square in a round slot if the launcher doesn't round it.
    # Android 7.1 introduced round icons.
    # Let's just save the same padded icon, assuming the leaf in center is the important part. App context usually masks it or just shows it.
    # Ideally, apply a circular mask for "round".
    
    # Create circular mask
    mask = np.zeros((legacy_size, legacy_size), dtype=np.uint8)
    cv2.circle(mask, (legacy_size//2, legacy_size//2), legacy_size//2, 255, -1)
    
    # Apply mask to alpha channel? No, 'ic_launcher_round' should be the image *designed* to be round.
    # If we have a transparent background, the "round" icon is just the logo.
    # If we want a solid background circle with logo inside:
    # 1. Create green circle. 2. Overlay leaf.
    
    # Let's create a full "round with background" icon for legacy round format.
    round_canvas = np.zeros((legacy_size, legacy_size, 4), dtype=np.uint8)
    # Green circle background
    cv2.circle(round_canvas, (legacy_size//2, legacy_size//2), legacy_size//2, (85, 122, 0, 255), -1) # BGR for #007a55 is 55, 7a, 00? No.
    # #007a55 -> R=0, G=122, B=85. OpenCv uses BGR -> (85, 122, 0).
    
    # Resize leaf for this smaller icon
    # scale leaf to fit nicely in circle. Circle diam 192. Leaf should be maybe 120?
    icon_leaf_scale = 100 / max(h, w)
    l_w = int(w * icon_leaf_scale)
    l_h = int(h * icon_leaf_scale)
    small_leaf = cv2.resize(img, (l_w, l_h), interpolation=cv2.INTER_AREA)
    
    lx = (legacy_size - l_w) // 2
    ly = (legacy_size - l_h) // 2
    
    # Overlay leaf on green circle
    # We need to handle alpha blending since leaf is transparent/white?
    # Actually prompt says "transparent leaf". If it is white pixels, we just copy non-transparent ones.
    
    # Simple alpha overlay
    alpha_s = small_leaf[:, :, 3] / 255.0
    alpha_l = 1.0 - alpha_s
    
    for c in range(0, 3):
        round_canvas[ly:ly+l_h, lx:lx+l_w, c] = (alpha_s * small_leaf[:, :, c] +
                                                 alpha_l * round_canvas[ly:ly+l_h, lx:lx+l_w, c])
    
    round_canvas[ly:ly+l_h, lx:lx+l_w, 3] = 255 # standard full alpha for the icon shape, or keep it masked?
    # Actually, legacy round icons are usually not transparent rects, they are circular images.
    
    legacy_round_path = os.path.join(project_root, "android", "app", "src", "main", "res", "mipmap-xxhdpi", "ic_launcher_round.png")
    cv2.imwrite(legacy_round_path, round_canvas)
    print(f"Saved legacy round icon to {legacy_round_path}")


if __name__ == "__main__":
    create_adaptive_foreground()
