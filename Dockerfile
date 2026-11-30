FROM node:24.22.3-trixie-slim@sha256:4d00acb4bcc42c454c4eb801526f7ad7f772ea3bd4fd168c5cc2e384abcbb9d4 AS base
WORKDIR /app

FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json index.html resume.pdf ./
COPY fonts/ fonts/
COPY img/ img/
COPY scripts/build-frontend.mjs scripts/public-files.mjs scripts/verify-content.mjs scripts/write-build-metadata.mjs scripts/
COPY src/server/ src/server/

ARG APP_VERSION
ARG GIT_COMMIT
RUN : "${GIT_COMMIT:?Set GIT_COMMIT to a full source commit SHA}" \
    && test "${APP_VERSION:?Set APP_VERSION to the package.json version}" = "$(node -p 'require("./package.json").version')" \
    && npm run build \
    && npm run verify:content \
    && find dist/server -type f \( -name '*.d.ts' -o -name '*.map' \) -delete

FROM base AS production-dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM base AS runtime
# Apply DSA-6657-1 and remove package managers used only during the build.
RUN apt-get -o APT::Update::Error-Mode=any update \
    && apt-get install -y --no-install-recommends --only-upgrade libzstd1 \
    && dpkg --compare-versions "$(dpkg-query --showformat='${Version}' --show libzstd1)" ge '1.5.7+dfsg-1+deb13u1' \
    && rm -rf /var/lib/apt/lists/* /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack "/opt/yarn-v${YARN_VERSION}" \
    && rm -f /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg

ARG APP_VERSION
ARG GIT_COMMIT
LABEL org.opencontainers.image.source="https://github.com/abhi-jith23/abhi-jith23.github.io" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${GIT_COMMIT}"

ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=production-dependencies /app/package.json ./
COPY --from=production-dependencies /app/node_modules/ ./node_modules/
COPY --from=build /app/dist/ ./dist/

USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
    CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/api/v1/health', {signal: AbortSignal.timeout(2000)}).then((response) => process.exit(response.status === 200 ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/server/server.js"]
