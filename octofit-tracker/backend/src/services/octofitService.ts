import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && mongoose.isValidObjectId(value);
}

interface ActivityInput {
  userId?: unknown;
  teamId?: unknown;
  type?: unknown;
  minutes?: unknown;
}

interface TeamInput {
  name?: unknown;
  mascot?: unknown;
  members?: unknown;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const body = (input ?? {}) as ActivityInput;
  if (!isObjectId(body.userId) || !isObjectId(body.teamId)) {
    throw httpError(400, 'A valid userId and teamId are required');
  }
  if (typeof body.type !== 'string' || body.type.trim().length === 0) {
    throw httpError(400, 'Activity type is required');
  }
  if (typeof body.minutes !== 'number' || !Number.isFinite(body.minutes) || body.minutes <= 0) {
    throw httpError(400, 'Activity minutes must be a positive number');
  }

  const [user, team] = await Promise.all([
    User.findById(body.userId),
    Team.findById(body.teamId),
  ]);
  if (!user || !team) {
    throw httpError(404, 'User or team not found');
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type: body.type.trim(),
    minutes: body.minutes,
    points: body.minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const body = (input ?? {}) as TeamInput;
  if (typeof body.name !== 'string' || body.name.trim().length === 0) {
    throw httpError(400, 'Team name is required');
  }

  const mascot = typeof body.mascot === 'string' ? body.mascot.trim() : '';
  const memberValues = body.members === undefined ? [] : body.members;
  if (!Array.isArray(memberValues) || !memberValues.every(isObjectId)) {
    throw httpError(400, 'Team members must be valid user IDs');
  }

  const members = await User.find({ _id: { $in: memberValues } }).select('_id');
  if (members.length !== memberValues.length) {
    throw httpError(404, 'One or more team members were not found');
  }

  const team = await Team.create({
    name: body.name.trim(),
    mascot,
    members: members.map((member) => member._id),
  });
  await User.updateMany(
    { _id: { $in: members.map((member) => member._id) } },
    { $set: { team: team._id } },
  );
  return team;
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);
  const totalsByTeam = new Map(totals.map((entry) => [entry._id.toString(), entry.totalPoints]));
  const teams = await Team.find().lean();
  const leaderboard = teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .filter((entry) => entry.totalPoints > 0)
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));

  return leaderboard;
}

export async function suggestWorkouts(userEmail: string) {
  let email: string;
  try {
    email = decodeURIComponent(userEmail).trim().toLowerCase();
  } catch {
    throw httpError(400, 'Invalid user email');
  }
  if (!email) {
    throw httpError(400, 'User email is required');
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw httpError(404, 'User not found');
  }

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const focus = recentActivity?.type?.trim().toLowerCase() || user.fitnessGoal.trim().toLowerCase();
  const goal = user.fitnessGoal.trim().toLowerCase();

  let workout = await Workout.findOne({
    focus: { $in: [focus, goal] },
  }).lean();
  if (!workout) {
    workout = await Workout.findOne().lean();
  }
  if (!workout) {
    throw httpError(404, 'No workout suggestions available');
  }

  const reason = recentActivity
    ? `Recommended for your recent ${recentActivity.type} activity and ${goal} goal`
    : `Recommended to support your ${goal} goal`;

  return [{ ...workout, reason }];
}

export { User };
