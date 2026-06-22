// Domain
export const API_DOMAIN = import.meta.env.VITE_API_DOMAIN;

// Endpoint
export const ENDPOINT = {
  V3: `${API_DOMAIN}/gd/v3`,
};

export const PRESIGNED_UPLOAD = `${ENDPOINT.V3}/presigned_upload_url`;
