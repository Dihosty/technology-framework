function imageUrl(request, imagePath) {
  if (!imagePath) {
    return null;
  }

  const host = request.host || request.hostname || request.headers.host;
  const normalized = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${request.protocol}://${host}${normalized}`;
}

function addImageUrl(request, student) {
  return {
    ...student,
    image: imageUrl(request, student.image),
  };
}

export { imageUrl, addImageUrl };
