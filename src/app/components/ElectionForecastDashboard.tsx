import React, { useMemo, useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import {
  runForecast,
  getClassForecasts,
  type ForecastResult,
  type ClassForecastRow,
  type VoteSettingsMap,
  type VoteCategorySettings,
} from '../services/electionForecast';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { ScrollArea, ScrollBar } from './ui/scroll-area';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const CATEGORY_COLORS: Record<string, string> = {
  FPM: '#22c55e',
  A: '#3b82f6',
  B: '#f59e0b',
  C: '#ef4444',
  D: '#8b5cf6',
  None: '#94a3b8',
};

const FALLBACK_COLORS = ['#0ea5e9', '#22c55e', '#eab308', '#f97316', '#a855f7', '#ec4899', '#64748b'];

const STATUS_COLORS = {
  Safe: 'bg-green-100 text-green-800 border-green-300',
  Competitive: 'bg-amber-100 text-amber-800 border-amber-300',
  Risk: 'bg-red-100 text-red-800 border-red-300',
};

const ROW_STATUS_CLASS = {
  Safe: 'bg-green-50 border-l-4 border-l-green-500',
  Competitive: 'bg-amber-50 border-l-4 border-l-amber-500',
  Risk: 'bg-red-50 border-l-4 border-l-red-500',
};

export const ElectionForecastDashboard: React.FC = () => {
  const { students, classes, loadState } = useData();
  const [voteSettings, setVoteSettings] = useState<VoteSettingsMap>({});

  const { voteCategoryKeys, voteCategoryCounts } = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of students) {
      if (!s.isVoter) continue;
      const key = s.voteCategory && s.voteCategory.trim() ? s.voteCategory : 'None';
      counts[key] = (counts[key] ?? 0) + 1;
    }
    const keys = Object.keys(counts).sort((a, b) => {
      if (a === 'FPM') return -1;
      if (b === 'FPM') return 1;
      if (a === 'None') return 1;
      if (b === 'None') return -1;
      return a.localeCompare(b);
    });
    return { voteCategoryKeys: keys, voteCategoryCounts: counts };
  }, [students]);

  const defaultSettingsForCategory = (key: string): VoteCategorySettings => {
    if (key === 'FPM') return { turnoutPct: 100, fpmSharePct: 100 };
    if (key === 'A') return { turnoutPct: 100, fpmSharePct: 90 };
    if (key === 'C' || key === 'D') return { turnoutPct: 100, fpmSharePct: 0 };
    // B, None, and any other new lists start at 0 turnout with neutral FPM share.
    return { turnoutPct: 0, fpmSharePct: 50 };
  };

  // Initialise / sync settings whenever the underlying categories change.
  useEffect(() => {
    setVoteSettings((prev) => {
      const next: VoteSettingsMap = { ...prev };
      for (const key of voteCategoryKeys) {
        if (!next[key]) {
          next[key] = defaultSettingsForCategory(key);
        }
      }
      // Remove settings for categories that no longer exist.
      for (const key of Object.keys(next)) {
        if (!voteCategoryKeys.includes(key)) {
          delete next[key];
        }
      }
      return next;
    });
  }, [voteCategoryKeys]);
  const forecast: ForecastResult | null = useMemo(() => {
    if (!students.length || !Object.keys(voteSettings).length) return null;
    return runForecast({
      students,
      voteSettings,
    });
  }, [students, voteSettings]);

  const classRows = useMemo(() => {
    if (!forecast || !classes.length) return [];
    return getClassForecasts(classes, voteSettings);
  }, [classes, forecast, voteSettings]);

  // Section filter is now fully dynamic based on the Category column
  // from Excel/DB. Any new section automatically appears here.
  const [sectionFilter, setSectionFilter] = useState<string>('All');

  const sectionOptions = useMemo(() => {
    const unique = new Set<string>();
    for (const row of classRows) {
      if (row.section) unique.add(row.section);
    }
    return ['All', ...Array.from(unique).sort()];
  }, [classRows]);
  const filteredClassRows = useMemo(() => {
    if (sectionFilter === 'All') return classRows;
    return classRows.filter((r) => r.section === sectionFilter);
  }, [classRows, sectionFilter]);

  if (loadState === 'loading' || loadState === 'idle') {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-[50vh]">
        <p className="text-muted-foreground">Loading data…</p>
      </div>
    );
  }

  if (!forecast) {
    return (
      <div className="container mx-auto p-6">
        <p className="text-muted-foreground">No student data available for forecast.</p>
      </div>
    );
  }

  const pieData =
    forecast && voteCategoryKeys.length
      ? voteCategoryKeys
          .map((key, index) => ({
            name: key === 'None' ? 'No Category' : key,
            value: forecast.categoryCounts[key] ?? 0,
            color: CATEGORY_COLORS[key] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length],
          }))
          .filter((d) => d.value > 0)
      : [];

  const projectedVotesBarData = [
    { name: 'FPM', votes: Math.round(forecast.projectedFPMVotes), fill: CATEGORY_COLORS.FPM },
    {
      name: 'Opposition',
      votes: Math.round(forecast.totalVotesCast - forecast.projectedFPMVotes),
      fill: '#94a3b8',
    },
  ];

  const seatBlocks: { id: number; winner: 'FPM' | 'Opposition' }[] = [];
  if (forecast) {
    for (let i = 0; i < forecast.projectedFPMSeats; i++) {
      seatBlocks.push({ id: i, winner: 'FPM' });
    }
    for (let i = 0; i < forecast.projectedOppositionSeats; i++) {
      seatBlocks.push({ id: forecast.projectedFPMSeats + i, winner: 'Opposition' });
    }
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 md:p-6 py-4 sm:py-6 space-y-6 sm:space-y-8 max-w-full overflow-x-hidden">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Election Forecast & Seat Simulation</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Live projections from current data. Adjust per-category turnout and FPM share to see
          outcomes.
        </p>
      </div>

      {/* Per-category voting assumptions */}
      <Card>
        <CardHeader>
          <CardTitle>Category Voting Assumptions</CardTitle>
          <p className="text-sm text-muted-foreground">
            For each voting category, choose what percentage will actually vote and what share of
            those votes go to FPM (vs opposition).
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {voteCategoryKeys.map((key, index) => {
            const settings = voteSettings[key] ?? defaultSettingsForCategory(key);
            const label = key === 'None' ? 'No Category' : key;
            const count = voteCategoryCounts[key] ?? 0;
            const color = CATEGORY_COLORS[key] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
            return (
              <div key={key} className="space-y-2 border rounded-md p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-medium">
                      {label} ({count} voters)
                    </span>
                  </div>
                </div>
                <div className="mt-2 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label>Turnout: {settings.turnoutPct}%</Label>
                    <Slider
                      value={[settings.turnoutPct]}
                      onValueChange={([v]) =>
                        setVoteSettings((prev) => ({
                          ...prev,
                          [key]: { ...(prev[key] ?? defaultSettingsForCategory(key)), turnoutPct: v },
                        }))
                      }
                      min={0}
                      max={100}
                      step={1}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>FPM share of votes: {settings.fpmSharePct}%</Label>
                    <Slider
                      value={[settings.fpmSharePct]}
                      onValueChange={([v]) =>
                        setVoteSettings((prev) => ({
                          ...prev,
                          [key]: { ...(prev[key] ?? defaultSettingsForCategory(key)), fpmSharePct: v },
                        }))
                      }
                      min={0}
                      max={100}
                      step={1}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard label="Total Eligible Voters" value={forecast.totalEligibleVoters} />
        <SummaryCard label="Total Students" value={forecast.totalStudents} />
        <SummaryCard label="Number of Seats" value={forecast.seats} />
        <SummaryCard label="Expected Voters" value={forecast.expectedVotersCount} />
        <SummaryCard label="Total votes cast" value={Math.round(forecast.totalVotesCast)} />
        <SummaryCard label="Expected Turnout %" value={`${forecast.expectedTurnoutPct.toFixed(1)}%`} />
        <SummaryCard label="Projected FPM Votes" value={forecast.projectedFPMVotes.toFixed(1)} />
        <SummaryCard label="Projected FPM %" value={`${forecast.projectedFPMPct.toFixed(1)}%`} />
        <SummaryCard label="Projected FPM Seats" value={forecast.projectedFPMSeats} />
        <SummaryCard label="Majority Threshold" value={forecast.majorityThreshold} />
        <SummaryCard label="Seat Margin" value={forecast.seatMargin} />
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm font-medium text-muted-foreground">Status</div>
            <Badge className={STATUS_COLORS[forecast.status]}>{forecast.status}</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground py-8 text-center">No category data</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Projected Votes</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={projectedVotesBarData} layout="vertical" margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={80} />
                <Tooltip />
                <Bar dataKey="votes" name="Votes" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle>Seat Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {seatBlocks.map((b) => (
                <div
                  key={b.id}
                  className="w-8 h-8 rounded border"
                  style={{
                    backgroundColor: b.winner === 'FPM' ? '#22c55e' : '#94a3b8',
                  }}
                  title={b.winner}
                />
              ))}
            </div>
            <div className="mt-2 flex gap-4 text-sm">
              <span className="text-green-600 font-medium">FPM: {forecast.projectedFPMSeats}</span>
              <span className="text-slate-600">Opposition: {forecast.projectedOppositionSeats}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Class-level table */}
      <Card className="overflow-hidden">
        <CardHeader className="px-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <CardTitle className="text-base sm:text-lg">Class-Level Strategic Table</CardTitle>
            <Select value={sectionFilter} onValueChange={(v) => setSectionFilter(v)}>
              <SelectTrigger className="w-full sm:w-[140px] min-h-[44px] sm:min-h-0">
                <SelectValue placeholder="Section" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Sections</SelectItem>
                {sectionOptions
                  .filter((s) => s !== 'All')
                  .map((section) => (
                    <SelectItem key={section} value={section}>
                      {section}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="px-2 sm:px-6">
          <ScrollArea className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>Section</TableHead>
                  <TableHead>Eligible</TableHead>
                  {voteCategoryKeys.map((key) => (
                    <TableHead key={key}>{key === 'None' ? 'No Category' : key}</TableHead>
                  ))}
                  <TableHead>Projected FPM contrib.</TableHead>
                  <TableHead>Risk</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClassRows.map((row) => (
                  <TableRow key={row.classId} className={ROW_STATUS_CLASS[row.riskLevel]}>
                    <TableCell className="font-medium">{row.className}</TableCell>
                    <TableCell>{row.section}</TableCell>
                    <TableCell>{row.eligibleVoters}</TableCell>
                    {voteCategoryKeys.map((key) => (
                      <TableCell key={key}>{row.categoryCounts[key] ?? 0}</TableCell>
                    ))}
                    <TableCell>{row.projectedFPMContribution.toFixed(1)}</TableCell>
                    <TableCell>
                      <Badge className={STATUS_COLORS[row.riskLevel]}>{row.riskLevel}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="text-sm font-medium text-muted-foreground">{label}</div>
        <div className="text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}
