export default function UnsupportedDevice() {
  return (
    <div className="bg-paper flex h-dvh w-full flex-col items-center justify-center p-5 text-center">
      <div className="max-w-md">
        <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">서비스 이용 안내</h1>
        <p className="text-graphite mt-4 text-base leading-7 break-keep sm:text-lg">
          이 서비스는 태블릿 및 데스크톱 환경에 최적화되어 있습니다.
          <br />
          원활한 사용을 위해 768px 이상의 화면에서 접속해 주세요.
        </p>
      </div>
    </div>
  );
}
