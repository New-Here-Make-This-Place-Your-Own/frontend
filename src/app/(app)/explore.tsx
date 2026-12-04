import { Redirect } from 'expo-router';
// Past quests now live in the Journal under "Missed".
export default function Explore() { return <Redirect href="/library" />; }
