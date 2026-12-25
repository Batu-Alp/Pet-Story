// Voices this project is allowed to use. Each entry was checked for its licence
// and for speaker consent; see THIRD_PARTY_LICENSES.md before adding one.
// Files are pinned to a revision and a checksum.
const REVISION = '6f75de49';
const BASE = `https://huggingface.co/rhasspy/piper-voices/resolve/${REVISION}`;

export const VOICE_CATALOG = {
  'tr_TR-dfki-medium': {
    language: 'tr',
    license: 'CC BY-NC-SA 4.0',
    commercialUse: false,
    url: `${BASE}/tr/tr_TR/dfki/medium/tr_TR-dfki-medium.onnx`,
    sha256: '2a1eeca0c95bbd0b941544c78f2e70403c12498f6f19a6b61c3f95aa2fed8e25',
  },
};
