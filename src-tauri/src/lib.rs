use std::fs;
use rfd::FileDialog;

#[tauri::command]
fn pick_audio_file() -> Option<String> {
    FileDialog::new()
        .add_filter("Audio / Video", &["mp3", "wav", "ogg", "flac", "m4a", "mp4"])
        .pick_file()
        .map(|p| p.to_string_lossy().to_string())
}

#[tauri::command]
fn pick_project_file() -> Option<String> {
    FileDialog::new()
        .add_filter("NoteSlice projekt", &["nslice", "json"])
        .pick_file()
        .map(|p| p.to_string_lossy().to_string())
}

#[tauri::command]
fn save_project_dialog(suggested_name: String, content: String) -> Result<Option<String>, String> {
    let path = FileDialog::new()
        .add_filter("NoteSlice projekt", &["nslice"])
        .set_file_name(&suggested_name)
        .save_file();

    if let Some(p) = path {
        fs::write(&p, content).map_err(|e| e.to_string())?;
        Ok(Some(p.to_string_lossy().to_string()))
    } else {
        Ok(None)
    }
}

#[tauri::command]
fn read_file_bytes(path: String) -> Result<Vec<u8>, String> {
    fs::read(&path).map_err(|e| e.to_string())
}

#[tauri::command]
fn read_text_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_startup_project() -> Option<String> {
    std::env::args()
        .skip(1)
        .find(|arg| arg.to_lowercase().ends_with(".nslice"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            pick_audio_file,
            pick_project_file,
            save_project_dialog,
            read_file_bytes,
            read_text_file,
            get_startup_project
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}