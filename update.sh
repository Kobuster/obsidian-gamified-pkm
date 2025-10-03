#!/bin/bash
git checkout main
git pull upstream main
git checkout my-tweaks
git rebase main
npm run build
git push origin my-tweaks
