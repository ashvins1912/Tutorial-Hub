import java.io.*;
import java.util.*;

public class Optimal {
    static int[] solve(int n) {
        if (n < 2) return new int[0];
        boolean[] s = new boolean[n + 1];
        Arrays.fill(s, true);
        s[0] = false;
        s[1] = false;
        for (int i = 2; i * i <= n; i++)
            if (s[i]) for (int j = i * i; j <= n; j += i) s[j] = false;
        int c = 0;
        for (int i = 2; i <= n; i++) if (s[i]) c++;
        int[] out = new int[c];
        c = 0;
        for (int i = 2; i <= n; i++) if (s[i]) out[c++] = i;
        return out;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(format(solve(Integer.parseInt(f[0].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
