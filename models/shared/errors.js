
export class RowdyApiError extends Error{constructor(m,d={}){super(m);this.name='RowdyApiError';this.status=d.status||0;this.code=d.code||'rowdy_api_error';this.baseUrl=d.baseUrl||'';}}
export function assertImageResult(data,model){if(!data||typeof data.image!=='string'||!data.image.startsWith('data:image/'))throw new RowdyApiError('Image generation returned no real image; no fake image is shown.',{code:'no_image_returned'});return {...data,label:data.label||'AI-generated image',model:data.model||model};}
