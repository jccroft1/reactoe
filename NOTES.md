# React Hello World 

## Required 

* node v26 

## Setup 

We create the package.json to install packages. 

```
npm init -y
```

Then we need the actual "react" package. Plus "react-dom" because we're on the web. 

```
npm install react react-dom
```

Then, we want to use jsx and do hot reloading. So we install vite as a development dependency (not needed for prod builds). 

```
npm install -D vite
```

## Type checking 

We want to use typescript for type checking. We thus also need the react types installing. 

```
npm install -D typescript @types/react @types/react-dom
```

## Add commands 

We set this in package.json to add type checking to our tooling (vite doesn't do it because it strips the types) and also the dev/prod build command. 

```
"scripts": {
  "dev": "vite",
  "check": "tsc --noEmit",
  "build": "tsc --noEmit && vite build"
}
```

## Run 

For development: 

```
npm run dev
```

For production: 

```
npm run build
```