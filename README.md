# GachaSpin

GachaSpin is an interactive, 3D web-based decision maker. Enter your options, spin the machine, and let a delightfully animated gacha capsule choose for you. It's built for those small, fun decisions with a sleek user interface and engaging 3D physics.

## ✨ Features

- **Interactive 3D Gacha Machine**: Beautifully rendered 3D scene using Three.js with realistic physics powered by Rapier.
- **Customizable Choices**: Input your own list of options to be randomized.
- **Engaging Animations**: Smooth capsule dispensing animations, material rendering, and lighting effects.
- **Screen Recording**: Built-in functionality to record your spins and download or share the results as evidence.
- **Modern UI/UX**: Clean, responsive, and accessible interface built with React and styled with Tailwind CSS.
- **Contribution Modal**: Support the project easily via the built-in QRIS modal.

## 🛠 Technology Stack

- **[React 19](https://react.dev/)**: Frontend UI library.
- **[Vite 8](https://vitejs.dev/)**: Next-generation frontend tooling.
- **[Three.js](https://threejs.org/)**: 3D graphics and rendering.
- **[@dimforge/rapier3d-compat](https://rapier.rs/)**: Fast and robust 3D physics engine.
- **[Tailwind CSS 4](https://tailwindcss.com/)**: Utility-first CSS framework for styling.
- **[Lucide React](https://lucide.dev/)**: Beautiful, consistent icons.
- **[html-to-image](https://github.com/bubkoo/html-to-image)**: For capturing UI elements.
- **[Oxlint](https://oxc.rs/docs/guide/usage/linter)**: Fast and reliable code linter.

## 🚀 Getting Started

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer

### Installation

Clone the repository and install the dependencies:

```bash
git clone <repository-url>
cd gashapon
npm install
```

### Development Server

Start the local development server:

```bash
npm run dev
```

Open the URL provided in your terminal (usually `http://localhost:5173`) to view the application.

## 📜 Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the development server with hot module replacement (HMR). |
| `npm run build` | Builds the app for production to the `dist/` folder. |
| `npm run preview` | Previews the production build locally. |
| `npm run lint` | Runs Oxlint to check for code quality and style issues. |

## 📂 Project Structure

```text
gashapon/
├── public/                 # Static assets and icons
├── src/
│   ├── App.jsx             # Root component wrapper
│   ├── App.css             # Component-specific styles
│   ├── index.css           # Global styles and Tailwind configuration
│   ├── main.jsx            # React entry point
│   ├── qris.jpeg           # Contribution QR code
│   └── GachaSpinMachine.jsx # Main 3D scene, UI logic, and physics integration
├── index.html              # HTML entry point
├── package.json            # Project dependencies and scripts
└── vite.config.js          # Vite configuration
```

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
