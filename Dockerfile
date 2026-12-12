# Juice server + web app in one image.  Build from the repo root:  docker build -t juice .
FROM node:22-alpine AS build
WORKDIR /src
COPY app/package*.json app/
RUN cd app && npm ci --legacy-peer-deps
COPY server/package*.json server/
RUN cd server && npm ci
COPY app app
COPY server server
ARG APP_VERSION=
ENV APP_VERSION=$APP_VERSION
RUN cd app && npx vite build
RUN cd server && npm run build

# speech recognition for automatic lyrics (whisper.cpp). Built portable (no -march=native) so it also runs on a different CPU than the builder's.
FROM alpine:3.21 AS whisper
RUN apk add --no-cache build-base cmake git
ARG WHISPER_REF=v1.7.6
RUN git clone --depth 1 --branch $WHISPER_REF https://github.com/ggerganov/whisper.cpp /w && cd /w \
 && X86=""; if [ "$(uname -m)" = x86_64 ]; then X86="-DGGML_AVX=ON -DGGML_AVX2=ON -DGGML_FMA=ON -DGGML_F16C=ON"; fi \
 && cmake -B build -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DGGML_NATIVE=OFF -DGGML_OPENMP=OFF $X86 -DWHISPER_BUILD_TESTS=OFF -DWHISPER_BUILD_SERVER=OFF \
 && cmake --build build -j2 --config Release --target whisper-cli \
 && /w/build/bin/whisper-cli --help 2>&1 | grep -q -- --vad-model   # fail the build if this version has no voice detection

FROM node:22-alpine
# the version this image was released as (the desktop app reloads its interface when the server runs a newer one)
ARG APP_VERSION=
ENV APP_VERSION=$APP_VERSION
ENV NODE_ENV=production JUICE_MUSIC_DIR=/music JUICE_DATA_DIR=/data JUICE_WEB_DIR=/app/web PORT=8080 NODE_NO_WARNINGS=1
RUN apk add --no-cache ffmpeg   # loudness analysis (volume normalisation); Juice still works without it
COPY --from=whisper /w/build/bin/whisper-cli /usr/local/bin/whisper-cli
WORKDIR /app
COPY --from=build /src/server/dist/server.mjs server.mjs
COPY --from=build /src/app/dist web
VOLUME ["/music", "/data"]
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/api/health || exit 1
CMD ["node", "server.mjs"]
