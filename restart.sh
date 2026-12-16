#!/usr/bin/env bash
set -euo pipefail

BLOG_DIR="/var/www/blog"

if [ ! -d "$BLOG_DIR/.git" ]; then
  echo "错误: 未找到博客部署目录 $BLOG_DIR" >&2
  exit 1
fi

echo "==> 拉取最新静态产物 (origin/deploy)..."
git -C "$BLOG_DIR" fetch --depth 1 origin deploy
git -C "$BLOG_DIR" reset --hard origin/deploy
git -C "$BLOG_DIR" clean -fd -e restart.sh
chmod -R a+rX "$BLOG_DIR"

if command -v nginx >/dev/null 2>&1; then
  echo "==> 校验并重载 Nginx..."
  nginx -t
  if command -v systemctl >/dev/null 2>&1; then
    systemctl reload nginx
  else
    nginx -s reload
  fi
fi

echo "==> 部署完成，当前版本: $(git -C "$BLOG_DIR" rev-parse --short HEAD)"
