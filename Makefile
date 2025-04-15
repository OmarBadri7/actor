all: build

build:
	npx tsc -p tsconfig.json

eslint:
	npx eslint src test

test:
	NODE_OPTIONS="$$NODE_OPTIONS --experimental-vm-modules" npx jest --coverage -c jest.config.ts

run: build
	node dist/src/affichage.js

watch:
	npx tsc -w -p tsconfig.json

clean:
	rm -f *~ src/*~ src/*/*~ test/*~ html/*~
	rm -rf dist/*

.PHONY: archive build clean eslint parcel test run watch
