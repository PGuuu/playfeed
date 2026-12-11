begin;

-- Legacy rows contain internal member IDs and can include old profile data.
-- Signed-in reads and writes go through the server.
revoke all privileges on table
  public.saves,
  public.likes,
  public.comments,
  public.scores,
  public.user_game_scores,
  public.remixes,
  public.playfeed_game_comments,
  public.playfeed_recommendations,
  public.playfeed_game_previews,
  public.user_games
from public, anon, authenticated;

-- The public catalog selects these display fields explicitly.
grant select (id, title, url, author, creator_url, created_at, preload_image_url)
  on table public.playfeed_recommendations to anon, authenticated;
grant select (game_url, image_url, share_image_url, width, height, updated_at)
  on table public.playfeed_game_previews to anon, authenticated;

-- The existing row policy restricts this access to published games.
grant select (
  id, slug, api_version, game_version, title, description, tip, bg, tags,
  controls, duration, score, remix_slots, script, screenshot, status,
  created_at, updated_at
) on table public.user_games to anon, authenticated;

commit;
