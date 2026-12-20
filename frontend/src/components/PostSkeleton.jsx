import { Box, Card, Skeleton } from "@mui/material";

export default function PostSkeleton({ withImage = false }) {
  return (
    <Card sx={{ p: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.75 }}>
        <Skeleton variant="circular" width={42} height={42} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="38%" height={20} />
          <Skeleton variant="text" width="26%" height={16} />
        </Box>
      </Box>

      <Skeleton variant="text" width="92%" height={20} />
      <Skeleton variant="text" width="68%" height={20} sx={{ mb: withImage ? 1.5 : 1 }} />

      {withImage && (
        <Skeleton
          variant="rounded"
          width="100%"
          height={230}
          sx={{ borderRadius: "12px", mb: 1.5 }}
        />
      )}

      <Box
        sx={{
          display: "flex",
          gap: 3,
          pt: 1.25,
          borderTop: "1px solid #1F2940",
        }}
      >
        <Skeleton variant="rounded" width={54} height={24} sx={{ borderRadius: 999 }} />
        <Skeleton variant="rounded" width={54} height={24} sx={{ borderRadius: 999 }} />
      </Box>
    </Card>
  );
}
