FROM node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8
WORKDIR /opt/teamspace
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --omit=dev --no-fund --no-audit && npm cache clean --force \
  && install -d -m 0700 -o node -g node /data
COPY src/ src/
COPY bin/ bin/
USER node
VOLUME /data
EXPOSE 47821
ENTRYPOINT ["node", "bin/teamspace.js", "serve", "--data", "/data", "--container"]
