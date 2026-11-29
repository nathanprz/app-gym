import { StyleSheet } from 'react-native';

export const C = {
  bg: '#0E0F12',
  card: '#1A1C21',
  card2: '#23262D',
  text: '#F2F3F5',
  dim: '#8B90A0',
  accent: '#B6F23C',
  accentText: '#0E0F12',
  danger: '#FF5C5C',
  border: '#2C2F38',
};

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  pad: { padding: 16, paddingBottom: 40 },
  h1: { color: C.text, fontSize: 26, fontWeight: '800', marginBottom: 12 },
  h2: { color: C.text, fontSize: 18, fontWeight: '700' },
  dim: { color: C.dim, fontSize: 13 },
  text: { color: C.text, fontSize: 15 },
  card: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  row: { flexDirection: 'row', alignItems: 'center' },
  btn: { backgroundColor: C.accent, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  btnText: { color: C.accentText, fontWeight: '800', fontSize: 15 },
  btnGhost: { backgroundColor: C.card2, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center' },
  btnGhostText: { color: C.text, fontWeight: '600' },
  input: {
    minWidth: 0,
    backgroundColor: C.card2,
    color: C.text,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: C.border,
  },
});
