# Forja

App de entrenamiento (Expo / React Native). Rutinas según el equipo de tu gym, fichas de ejercicios con animación, registro de entrenos y progreso.

## Instalar en tu celular (APK)
Descarga el `.apk` de la pestaña **Releases** del repositorio, ábrelo en tu Android y permite «instalar apps de origen desconocido» para tu navegador.

## Desarrollo
```bash
npm install
npx expo start
```

## Compilar
```bash
npx eas-cli login
npx eas-cli build -p android --profile preview      # APK de prueba
npx eas-cli build -p android --profile production   # .aab para Play Store
```

## Videos de ejercicios
Ver `assets/videos/LEEME.md`.
