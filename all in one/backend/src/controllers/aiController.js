const { exec } = require('child_process');
const path = require('path');

exports.getRecommendations = async (req, res) => {
    const { query } = req.query;
    if (!query) {
        return res.status(400).json({ error: 'No query provided' });
    }

    // Path to the python script that loads the pickled models
    const scriptPath = path.join(__dirname, '..', 'ai_recommender.py');

    // Try to find Python executable in common locations
    const pythonPaths = [
        path.join(__dirname, '..', '..', 'AI-Travel-Guide', '.venv', 'Scripts', 'python.exe'),
        path.join(process.cwd(), '..', 'AI-Travel-Guide', '.venv', 'Scripts', 'python.exe'),
        'python.exe',
        'python3.exe'
    ];
    
    let pythonCommand = '';
    for (const pythonPath of pythonPaths) {
        try {
            const fs = require('fs');
            if (fs.existsSync(pythonPath)) {
                pythonCommand = `"${pythonPath}"`;
                console.log(`Found Python at: ${pythonPath}`);
                break;
            }
        } catch (e) {
            console.log(`Python path not found: ${pythonPath}`);
        }
    }
    
    if (!pythonCommand) {
        console.log('Available Python paths checked:');
        pythonPaths.forEach(p => console.log(`- ${p}`));
        return res.status(500).json({ error: 'Python environment not found' });
    }

    // Sanitize query for command line
    const sanitizedQuery = query.replace(/"/g, '\\"');
    const fullCommand = `${pythonCommand} "${scriptPath}" "${sanitizedQuery}"`;

    exec(fullCommand, (error, stdout, stderr) => {
        if (error) {
            console.error(`Exec Error: ${error}`);
            console.error(`Stderr: ${stderr}`);
            
            // Fallback to mock data if Python script fails
            console.log('Falling back to mock recommendations...');
            const fallbackData = {
                destinations: [
                    { place: "Goa", country: "India", category: "Beach", rating: 4.8 },
                    { place: "Kerala", country: "India", category: "Beach", rating: 4.7 },
                    { place: "Andaman", country: "India", category: "Beach", rating: 4.6 },
                    { place: "Mumbai", country: "India", category: "Beach", rating: 4.5 },
                    { place: "Pondicherry", country: "India", category: "Beach", rating: 4.4 }
                ],
                hotels: [
                    { hotel_name: "Taj Resort", city: "Goa", price_per_night: 8000, rating: 4.8 },
                    { hotel_name: "Leela Palace", city: "Kerala", price_per_night: 12000, rating: 4.7 },
                    { hotel_name: "Sea Shell", city: "Andaman", price_per_night: 6000, rating: 4.6 }
                ],
                restaurants: [
                    { restaurant_name: "Beach Cafe", city: "Goa", cuisine_type: "Seafood", rating: 4.5 },
                    { restaurant_name: "Coconut Grove", city: "Kerala", cuisine_type: "South Indian", rating: 4.4 },
                    { restaurant_name: "Ocean View", city: "Andaman", cuisine_type: "Continental", rating: 4.3 }
                ]
            };
            
            return res.json(fallbackData);
        }

        try {
            const results = JSON.parse(stdout);
            if (results.error) {
                return res.status(500).json({ error: results.error });
            }

            // Success - return recommendations from the trained pickled models
            res.json(results);
        } catch (e) {
            console.error(`Parse Error: ${e}, Output: ${stdout}`);
            res.status(500).json({ error: 'Failed to process AI model output' });
        }
    });
};
