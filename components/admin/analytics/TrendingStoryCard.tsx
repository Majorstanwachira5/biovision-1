"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { biovisionApi } from "@/lib/api-config";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

interface ContentItem {
  id: string;
  title: string;
  excerpt: string;
  slug: string;
}

export default function TrendingStoryCard() {
  const [story, setStory] = useState<ContentItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const response = await biovisionApi.getFeaturedContent();
        if (response.success && response.data && response.data.length > 0) {
          setStory(response.data[0]);
        }
      } catch (error) {
        console.error("Failed to fetch featured content", error);
      } finally {
        setLoading(false);
      }
    }

    fetchFeatured();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Trending Story</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-full mt-1"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!story) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Trending Story</CardTitle>
        </CardHeader>
        <CardContent>
          <p>No trending story available at the moment.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trending Story of the Moment</CardTitle>
      </CardHeader>
      <CardContent>
        <h3 className="font-semibold text-lg">{story.title}</h3>
        <p className="text-sm text-gray-600 mt-2">{story.excerpt}</p>
        <Button asChild className="mt-4">
          <a
            href={`/admin/content?view=${story.slug}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Read More <ArrowRight className="w-4 h-4 ml-2" />
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
