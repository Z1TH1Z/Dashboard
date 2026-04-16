# TubePulse Dashboard

An interactive React dashboard for visualizing YouTube statistics and analytics. Built with Vite, React, Recharts, and Tailwind CSS.

## Features

- 📊 Interactive charts and data visualizations
- 📱 Responsive design for all devices
- ⚡ Fast development with Vite and HMR
- 🎨 Modern UI with Tailwind CSS and Framer Motion
- 📈 Real-time data processing and validation

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** (v7 or higher)
- **Python** (v3.8 or higher)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Z1TH1Z/Dashboard.git
cd Dashboard/youtube-dashboard
```

### 2. Install Dependencies

Install all Node.js dependencies:

```bash
npm install
```

### 3. Prepare the Data

Process the YouTube statistics CSV into a JSON format for the dashboard:

```bash
npm run data:prepare
```

This command:
- Reads `../Global YouTube Statistics.csv`
- Processes and transforms the data
- Outputs to `src/data.json`

### 4. Validate the Data (Optional)

Verify that the processed data is valid:

```bash
npm run data:validate
```

Or refresh data with validation in one command:

```bash
npm run data:refresh
```

## Running the Project

### Development Mode

Start the development server with hot module replacement:

```bash
npm run dev
```

The application will be available at: **http://localhost:5173/**

### Build for Production

Create an optimized production build:

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint to check code quality |
| `npm run data:prepare` | Transform CSV data to JSON |
| `npm run data:validate` | Validate the processed data |
| `npm run data:refresh` | Prepare and validate data |

## Project Structure

```
youtube-dashboard/
├── src/
│   ├── App.jsx              # Main application component
│   ├── main.jsx             # Entry point
│   ├── index.css            # Global styles
│   ├── data.json            # Processed YouTube statistics
│   └── assets/              # Images and static assets
├── public/                  # Public assets
├── index.html               # HTML template
├── package.json             # Dependencies and scripts
├── vite.config.js           # Vite configuration
├── eslint.config.js         # ESLint configuration
└── process_data.py          # Data processing script
```

## Technologies Used

- **React** - UI library
- **Vite** - Fast build tool and development server
- **Recharts** - Composable charting library
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Lucide React** - Icon library
- **PapaParse** - CSV parsing library

## Data Source

The dashboard uses YouTube statistics data from the Global YouTube Statistics dataset. Raw data is processed and transformed for dashboard visualization.

## Development

### Hot Module Replacement (HMR)

The development server supports HMR, so changes to your code will reflect in the browser instantly without a full page reload.

### ESLint

Check code quality with ESLint:

```bash
npm run lint
```

## Troubleshooting

### Port Already in Use

If port 5173 is already in use, Vite will automatically try the next available port.

### Data Processing Errors

Ensure the CSV file exists at `../Global YouTube Statistics.csv` and is properly formatted before running `npm run data:prepare`.

### Missing Dependencies

If you encounter missing module errors, run `npm install` again to ensure all dependencies are installed.

## Contributing

Contributions are welcome! Please feel free to submit pull requests or issues.

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or feedback, please open an issue on the GitHub repository.

In Copilot Chat, run:

```text
/build-youtube-dashboard
```

or invoke the skill directly:

```text
/youtube-2023-dashboard
```
