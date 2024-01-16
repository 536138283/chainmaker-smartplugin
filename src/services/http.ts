interface HttpsRequest {
  method?: 'POST';
  url: string;
  data: Record<string, any>;
  contentTye?: string;
}

export const httpsRequest = <T>({
  method = 'POST',
  url,
  data,
  contentTye = 'application/json',
}: HttpsRequest): Promise<T> =>
  new Promise((resolve, reject) => {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open(method, url, true);
      xhr.setRequestHeader('content-type', contentTye);
      xhr.onerror = (err) => {
        console.error('onerror', err);
        reject(err);
      };
      xhr.onabort = (err) => {
        console.error('onerror', err);
        reject(err);
      };
      xhr.send(JSON.stringify(data));
      xhr.onload = function () {
        if (xhr.status === 200) {
          resolve(JSON.parse(xhr.responseText));
        } else {
          reject(new Error(`xhr request failed,status:${xhr.status}`));
        }
      };
    } catch (error) {
      reject(error);
    }
  });
