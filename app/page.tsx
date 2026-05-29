"use client";

import { useState } from "react";

export default function Home() {

  const [username, setUsername] = useState("");
  const [userData, setUserData] = useState<any>(null);
  const [repos, setRepos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchGitHubUser() {

    if (!username) return;

    setLoading(true);
    setError("");
    setUserData(null);
    setRepos([]);

    try {

      // Fetch User Profile
      const response = await fetch(
        `https://api.github.com/users/${username}`
      );

      if (!response.ok) {
        throw new Error("User not found");
      }

      const data = await response.json();

      setUserData(data);

      // Fetch Repositories
      const repoResponse = await fetch(
        `https://api.github.com/users/${username}/repos`
      );

      const repoData = await repoResponse.json();

      // Sort repos by stars
      const sortedRepos = repoData.sort(
        (a: any, b: any) =>
          b.stargazers_count - a.stargazers_count
      );

      setRepos(sortedRepos);

    } catch (err) {

      setError("Something went wrong");

    } finally {

      setLoading(false);
    }
  }

  // Total Stars
  const totalStars = repos.reduce(
    (sum, repo) => sum + repo.stargazers_count,
    0
  );

  // Top Repository
  const topRepo = repos[0];

  // Most Used Language
  const languageCount: any = {};

  repos.forEach((repo) => {

    if (repo.language) {

      languageCount[repo.language] =
        (languageCount[repo.language] || 0) + 1;
    }
  });

  const topLanguage =
    Object.keys(languageCount).reduce(
      (a, b) =>
        languageCount[a] > languageCount[b]
          ? a
          : b,
      "Unknown"
    );

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center p-8">

      <h1 className="text-6xl font-bold mt-10">
        GitWrapped
      </h1>

      <input
        type="text"
        placeholder="Enter GitHub username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="mt-10 px-4 py-3 rounded-lg text-black bg-white w-80"
      />

      <button
        onClick={fetchGitHubUser}
        className="mt-6 bg-white text-black px-6 py-3 rounded-lg font-semibold"
      >
        Analyze
      </button>

      {loading && (
        <p className="mt-6">
          Loading...
        </p>
      )}

      {error && (
        <p className="mt-6 text-red-500">
          {error}
        </p>
      )}

      {userData && (

        <div className="bg-zinc-900 p-6 rounded-2xl text-center w-80 mt-10">

          <img
            src={userData.avatar_url}
            alt="profile"
            className="w-24 h-24 rounded-full mx-auto"
          />

          <h2 className="text-2xl font-bold mt-4">
            {userData.name || "No Name"}
          </h2>

          <p className="text-zinc-400">
            @{userData.login}
          </p>

          <div className="mt-4 space-y-2">

            <p>
              Followers: {userData.followers}
            </p>

            <p>
              Following: {userData.following}
            </p>

            <p>
              Public Repos: {userData.public_repos}
            </p>

          </div>

        </div>

      )}

      {repos.length > 0 && (

        <div className="bg-zinc-900 p-6 rounded-2xl w-80 mt-10 text-center">

          <h2 className="text-2xl font-bold mb-4">
            Developer Summary
          </h2>

          <div className="space-y-2">

            <p>
              Top Language: {topLanguage}
            </p>

            <p>
              Total Stars: {totalStars}
            </p>

            <p>
              Top Repo: {topRepo?.name}
            </p>

          </div>

        </div>

      )}

      {repos.length > 0 && (

        <div className="mt-10 w-full max-w-2xl">

          <h2 className="text-3xl font-bold mb-6 text-center">
            Repositories
          </h2>

          <div className="space-y-4">

            {repos.map((repo) => (

              <div
                key={repo.id}
                className="bg-zinc-900 p-4 rounded-xl"
              >

                <h3 className="text-xl font-semibold">
                  {repo.name}
                </h3>

                <p className="text-zinc-400 mt-1">
                  {repo.language || "No language"}
                </p>

                <p className="mt-2">
                  ⭐ {repo.stargazers_count}
                </p>

                <a
                  href={repo.html_url}
                  target="_blank"
                  className="text-blue-400 mt-2 inline-block"
                >
                  View Repository
                </a>

              </div>

            ))}

          </div>

        </div>

      )}

    </main>
  );
}