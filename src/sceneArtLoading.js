let trackedImages=null;

export function trackSceneImage(image){
  if(image&&trackedImages&&(!image.complete||!image.naturalWidth))trackedImages.add(image);
  return image;
}

export function collectSceneImages(request){
  const previous=trackedImages,images=new Set();
  trackedImages=images;
  try {request();} finally {trackedImages=previous;}
  return images;
}

export function waitForSceneImages(images,timeout=6500){
  if(!images.size)return Promise.resolve(0);
  return Promise.all([...images].map(image=>{
    if(image.complete)return Promise.resolve(Boolean(image.naturalWidth));
    return new Promise(resolve=>{
      const finish=ok=>{
        clearTimeout(timer);
        image.removeEventListener('load',loaded);
        image.removeEventListener('error',failed);
        resolve(ok);
      };
      const loaded=()=>finish(Boolean(image.naturalWidth));
      const failed=()=>finish(false);
      const timer=setTimeout(failed,timeout);
      image.addEventListener('load',loaded,{once:true});
      image.addEventListener('error',failed,{once:true});
      if(image.complete)loaded();
    });
  })).then(results=>results.filter(ok=>!ok).length);
}
