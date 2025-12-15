# Nairobi Air Quality Visualization 🌍

A comprehensive web application for visualizing and analyzing air quality data in Nairobi, Kenya. This interactive platform features real-time air quality monitoring, NDVI (Normalized Difference Vegetation Index) analysis, 3D mapping with ArcGIS, and crowdsourced environmental data collection.

## 🚀 Quick Start

**Get up and running in 3 steps:**

```bash
# 1. Clone the repository
git clone https://github.com/GDENISS/airquality.git
cd airquality

# 2. Install dependencies
npm install

# 3. Create environment file and start dev server
cp .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser and you're ready to explore!

> **Note**: The app will work with the default `.env.example` values for initial testing. For production use, get your own API token from [AirQo Platform](https://platform.airqo.net/).

## 📋 Table of Contents

- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Configuration](#-environment-configuration)
- [Running the Application](#-running-the-application)
- [Available Scripts](#-available-scripts)
- [Project Structure](#-project-structure)
- [Technologies Used](#-technologies-used)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

## ✨ Features

- **Interactive Home Page**: Beautiful split-view comparison showcasing Nairobi's environmental transformation
- **3D ArcGIS Scene**: Immersive 3D map visualization of Nairobi with air quality data overlays
- **NDVI Data Analysis**: Interactive charts displaying vegetation index data for environmental analysis
- **Crowdsourcing Platform**: Community-driven data collection for localized air quality monitoring
- **Responsive Navigation**: Intuitive floating navigation bar with keyboard shortcuts (Arrow keys)
- **Real-time Data Integration**: Connects to AirQo API for up-to-date air quality measurements

## 📦 Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js**: Version 16.x or higher (recommended: 20.x)
  - Download from [nodejs.org](https://nodejs.org/)
  - Verify installation: `node --version`

- **Package Manager**: Either npm (comes with Node.js) or pnpm
  - npm is included with Node.js
  - For pnpm: `npm install -g pnpm`

- **Git**: For version control
  - Download from [git-scm.com](https://git-scm.com/)

## 🚀 Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/GDENISS/airquality.git
cd airquality
```

### Step 2: Install Dependencies

Choose your preferred package manager:

#### Using npm (default):
```bash
npm install
```

#### Using pnpm (recommended for faster installs):
```bash
pnpm install
```

> **Note**: This project uses `pnpm-lock.yaml`, indicating pnpm was used originally. However, npm is fully compatible.

## 🔧 Environment Configuration

### Step 1: Create Environment File

Copy the example environment file:

```bash
cp .env.example .env
```

### Step 2: Configure Environment Variables

Open the `.env` file and update the following variables:

```env
# AirQo API Configuration
VITE_AIRQO_API_TOKEN=your_api_token_here
VITE_AIRQO_API_BASE_URL=https://api.airqo.net/api/v2

# Optional: Fallback Flask API (if running a local backend)
VITE_FLASK_API_URL=http://127.0.0.1:5000/api/stations
```

#### Getting an AirQo API Token:

1. Visit [AirQo Platform](https://platform.airqo.net/)
2. Create an account or log in
3. Navigate to API settings to generate your token
4. Replace `your_api_token_here` with your actual token

> **Note**: The application may work with the example token for testing, but it's recommended to get your own for production use.

## 🎯 Running the Application

### Development Mode

Start the development server with hot module replacement (HMR):

```bash
npm run dev
```

Or with pnpm:
```bash
pnpm dev
```

The application will be available at:
```
http://localhost:5173
```

Your browser should automatically open to this URL. If not, manually navigate to it.

### Building for Production

Create an optimized production build:

```bash
npm run build
```

The build output will be in the `dist/` directory.

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

This starts a local server to preview the built application.

## 🎮 Using the Application

### Navigation

The application features a beautiful floating navigation bar at the bottom of the screen with 4 main sections:

1. **Home** 🏠 - Interactive landing page showcasing Nairobi's environmental transformation
2. **Map** 🗺️ - 3D ArcGIS visualization with air quality data overlays
3. **Charts** 📊 - NDVI data analysis and visualization
4. **Let's Flip It** ❤️ - Community crowdsourcing platform

### Keyboard Shortcuts

- **Arrow Left (←)**: Navigate to previous section
- **Arrow Right (→)**: Navigate to next section

### Tips

- The navigation bar highlights the current section in yellow
- Hover over navigation icons to see section names
- Use the chevron buttons on either side for quick navigation
- All sections are fully responsive and work on various screen sizes

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Starts development server with hot reload |
| `npm run build` | Creates optimized production build |
| `npm run preview` | Previews production build locally |
| `npm run lint` | Runs ESLint to check code quality |

## 📁 Project Structure

```
airquality/
├── public/                      # Static assets
│   ├── nairobi-air-quality-data.json
│   ├── face-*.svg              # Emoji assets for feedback
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── arcgis/            # ArcGIS 3D map components
│   │   ├── data_analysis/     # NDVI charts and analytics
│   │   ├── crowdsource/       # Crowdsourcing features
│   │   ├── nairobi/           # Home page components
│   │   ├── ui/                # Reusable UI components
│   │   └── NairobiFlipPage.jsx
│   ├── assets/                # Images and data files
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility libraries
│   ├── utils/                 # Helper functions
│   ├── App.jsx                # Main application component
│   ├── main.jsx               # Application entry point
│   └── index.css              # Global styles
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore rules
├── components.json            # shadcn/ui configuration
├── eslint.config.js           # ESLint configuration
├── index.html                 # HTML entry point
├── jsconfig.json              # JavaScript configuration
├── package.json               # Project dependencies
├── tailwind.config.js         # Tailwind CSS configuration
├── vite.config.js             # Vite configuration
└── README.md                  # This file
```

## 🛠️ Technologies Used

### Frontend Framework & Build Tools
- **React 19.2**: Modern UI library with latest features
- **Vite**: Next-generation frontend tooling (using rolldown-vite for enhanced performance)
- **React Compiler**: Automatic optimization for React components

### Styling & UI
- **Tailwind CSS 4.x**: Utility-first CSS framework
- **Radix UI**: Unstyled, accessible UI components
- **Lucide React**: Beautiful icon library
- **tailwindcss-animate**: Animation utilities

### Data Visualization & Mapping
- **ArcGIS API for JavaScript**: 3D mapping and geospatial visualization
- **Recharts**: Composable charting library for React

### Development Tools
- **ESLint**: Code quality and consistency
- **PostCSS**: CSS processing
- **Babel React Compiler**: Automatic React optimization

### Utilities
- **class-variance-authority**: Component variant management
- **clsx & tailwind-merge**: Conditional class name utilities

## ⚠️ Important Notes

### ArcGIS Requirements

- The 3D map functionality requires **internet connectivity** to load ArcGIS resources
- ArcGIS JavaScript API is loaded from CDN (see `index.html`)
- First load may take longer as it downloads map tiles and 3D assets
- The app uses ArcGIS API version 4.34.8

### Environment Variables

- All environment variables must be prefixed with `VITE_` to be accessible in the React app
- Changes to `.env` require a dev server restart to take effect
- Never commit your `.env` file to version control (it's in `.gitignore`)

### Performance Considerations

- The React Compiler is enabled for automatic optimizations
- Initial build time may be longer but provides better runtime performance
- Large ArcGIS bundles are code-split for better loading performance

## 🔍 Troubleshooting

### Common Issues and Solutions

#### Issue: Port 5173 already in use

**Solution**: Either stop the process using that port or specify a different port:
```bash
npm run dev -- --port 3000
```

#### Issue: `Cannot find module '@arcgis/core'`

**Solution**: Ensure all dependencies are installed:
```bash
rm -rf node_modules
npm install
```

#### Issue: Environment variables not loading

**Solution**: 
1. Ensure your `.env` file is in the root directory
2. Restart the development server after changing `.env`
3. Verify variables are prefixed with `VITE_`

#### Issue: Build fails with memory error

**Solution**: Increase Node.js memory limit:
```bash
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

#### Issue: ArcGIS map not rendering

**Solution**:
1. Check browser console for errors
2. Verify internet connection (ArcGIS requires online access)
3. Ensure ArcGIS CSS is loaded (check network tab)
4. Try clearing browser cache

#### Issue: Slow development server startup

**Solution**: The React Compiler is enabled, which may slow initial builds. This is expected and provides runtime performance benefits.

#### Issue: `pnpm` command not found

**Solution**: 
- Use `npm` instead (fully compatible)
- Or install pnpm globally: `npm install -g pnpm`

### Getting Help

If you encounter issues not listed here:

1. Check the browser console for error messages
2. Verify all prerequisites are correctly installed
3. Ensure your Node.js version is 16.x or higher
4. Try deleting `node_modules` and reinstalling dependencies
5. Check the [Issues page](https://github.com/GDENISS/airquality/issues) on GitHub

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is part of environmental monitoring efforts for Nairobi. Please check with the repository owner for license information.

## 🌟 Acknowledgments

- **AirQo**: For providing air quality data API
- **Esri**: For ArcGIS mapping capabilities
- **Contributors**: All who have contributed to making this project better

---

**Need help?** Open an issue on GitHub or reach out to the maintainers.

**Happy coding!** 🚀
