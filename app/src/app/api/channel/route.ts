import { NextResponse } from "next/server";

type YouTubeChannelResponse = {
  items?: Array<{
    id: string;
    snippet: {
      title: string;
      description: string;
      thumbnails?: unknown;
    };
    statistics: {
      subscriberCount: string;
      viewCount: string;
      videoCount: string;
      hiddenSubscriberCount?: boolean;
    };
    contentDetails?: {
      relatedPlaylists?: {
        uploads?: string;
      };
    };
  }>;
  error?: {
    message?: string;
    errors?: Array<{ reason?: string; message?: string }>;
  };
};

type YouTubePlaylistResponse = {
  items?: Array<{
    id: string;
    snippet: {
      title: string;
      publishedAt: string;
      resourceId?: { videoId?: string };
      thumbnails?: unknown;
    };
    contentDetails?: { videoId?: string };
  }>;
};

const BASE_URL = "https://www.googleapis.com/youtube/v3";

export async function POST(request: Request) {
  const { apiKey, channelId } = (await request.json().catch(() => ({}))) as {
    apiKey?: string;
    channelId?: string;
  };

  if (!apiKey || !channelId) {
    return NextResponse.json(
      { error: "API key and channel ID are required." },
      { status: 400 },
    );
  }

  const channelUrl = new URL(`${BASE_URL}/channels`);
  channelUrl.searchParams.set("part", "snippet,statistics,contentDetails");
  channelUrl.searchParams.set("id", channelId);
  channelUrl.searchParams.set("key", apiKey);

  const channelResponse = await fetch(channelUrl, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  const channelJson =
    (await channelResponse.json()) as YouTubeChannelResponse;

  if (!channelResponse.ok) {
    const message =
      channelJson.error?.message ||
      channelJson.error?.errors?.[0]?.message ||
      "Unable to retrieve channel.";
    return NextResponse.json({ error: message }, { status: channelResponse.status });
  }

  const channel = channelJson.items?.[0];
  if (!channel) {
    return NextResponse.json(
      { error: "Channel not found. Double-check the Channel ID." },
      { status: 404 },
    );
  }

  const uploadsPlaylist = channel.contentDetails?.relatedPlaylists?.uploads;

  let uploads: YouTubePlaylistResponse["items"] = [];

  if (uploadsPlaylist) {
    const playlistUrl = new URL(`${BASE_URL}/playlistItems`);
    playlistUrl.searchParams.set("part", "snippet,contentDetails");
    playlistUrl.searchParams.set("playlistId", uploadsPlaylist);
    playlistUrl.searchParams.set("maxResults", "10");
    playlistUrl.searchParams.set("key", apiKey);

    const playlistResponse = await fetch(playlistUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (playlistResponse.ok) {
      const playlistJson =
        (await playlistResponse.json()) as YouTubePlaylistResponse;
      uploads = playlistJson.items ?? [];
    }
  }

  return NextResponse.json({
    channel,
    uploads,
  });
}
