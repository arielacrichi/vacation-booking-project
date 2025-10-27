import { Card, CardContent, Button } from "@mui/material";
import { ResponsiveContainer, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, } from "recharts";
import { saveAs } from 'file-saver';
import { useMemo } from 'react';

type Props = {
    vacations: { id: number; destination: string }[];
    followings: { vacation_id: number }[];
};

const FollowersChart = ({ vacations, followings }: Props) => {
    // 🧠 Group followers count per vacation
    const data = useMemo(() => {
        return vacations.map(vacation => {
            const followerCount = followings.filter(f => f.vacation_id === vacation.id).length;
            return {
                destination: vacation.destination,
                followers: followerCount
            };
        });
    }, [vacations, followings]);

    // 📈 Find the highest follower count to calculate dynamic Y-axis max
    const maxFollowers = Math.max(...data.map(d => d.followers));
    const yAxisMax = Math.ceil(maxFollowers + maxFollowers * 0.1); // Add 10% headroom

    // 💾 Convert to CSV and trigger download
    const handleDownloadCSV = () => {
        const csvContent = 'Destination,Followers\n' +
            data.map(row => `${row.destination},${row.followers}`).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        saveAs(blob, 'vacations-followers.csv');
    };

    return (
        <Card sx={{ p: 4, width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
            <CardContent>
                <h2 style={{ marginBottom: "1rem" }}>Followers per Vacation</h2>
                <ResponsiveContainer width="100%" height={500}>
                    <BarChart
                        data={data}
                        margin={{ top: 30, right: 30, left: 20, bottom: 60 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                            dataKey="destination"
                            angle={-30}
                            textAnchor="end"
                            interval={0}
                            height={80}
                        />
                        <YAxis domain={[0, yAxisMax]} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="followers" fill="#1976d2" />
                    </BarChart>
                </ResponsiveContainer>
                <Button variant="contained" sx={{ mt: 2 }} onClick={handleDownloadCSV}>
                    Download CSV
                </Button>
            </CardContent>
        </Card>
    );
};

export default FollowersChart;