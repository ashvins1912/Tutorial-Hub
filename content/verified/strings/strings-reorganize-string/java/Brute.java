import java.io.*;

public class Brute {
    static String found = null;

    static void permute(char[] a, int k) {
        if (found != null) return;
        if (k == a.length) {
            for (int i = 0; i + 1 < a.length; i++) if (a[i] == a[i + 1]) return;
            found = new String(a);
            return;
        }
        for (int i = k; i < a.length && found == null; i++) {
            char t = a[k]; a[k] = a[i]; a[i] = t;
            permute(a, k + 1);
            t = a[k]; a[k] = a[i]; a[i] = t;
        }
    }

    static String solve(String s) {
        found = null;
        permute(s.toCharArray(), 0);
        return found == null ? "" : found;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0])).append('\n');
        System.out.print(out);
    }
}
