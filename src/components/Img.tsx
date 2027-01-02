import { getImageProps, type ImageProps } from 'next/image';

// A picture in the right size for each screen. It is prepared on the server and, unlike <Image>
// from Next.js, needs no script in the browser.
export default function Img(props: ImageProps) {
  return <img {...getImageProps(props).props} />;
}
