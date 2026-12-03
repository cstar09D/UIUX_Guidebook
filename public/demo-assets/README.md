# 자체 제작 미디어 예제

interface-notes.mp4: 이 프로젝트에서 직접 생성한 6초, 640×360, 24fps H.264 무음 영상. 계획·디자인·구현 3단계를 보여주는 도형/문자 장면이며 외부 영상·폰트·이미지를 사용하지 않았다.

interface-notes-poster.svg: 같은 장면의 자작 벡터 포스터.
interface-notes-ko.vtt: 장면을 설명하는 한국어 자막.

src/demos/video-assets.ts는 위 파일의 data URL을 보관한다. sandbox iframe의 불투명 origin 및 내보낸 HTML에서도 네트워크/CORS 의존 없이 재생·자막을 확인하기 위한 작은 내장 예제다. 영상을 교체하면 포스터/자막/내장 데이터도 함께 갱신한다. 실제 서비스의 미디어 저장/CDN·사용자 업로드 체계는 별개다.
