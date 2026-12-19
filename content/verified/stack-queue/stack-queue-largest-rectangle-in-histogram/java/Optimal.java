import java.io.*;
import java.util.*;

public class Optimal {
    static int solve(int[] h) {
        int n = h.length, best = 0;
        int[] st = new int[n + 1];
        int top = 0;
        for (int i = 0; i <= n; i++) {
            int x = i < n ? h[i] : 0;
            while (top > 0 && h[st[top - 1]] >= x) {
                int t = st[--top];
                int left = top > 0 ? st[top - 1] + 1 : 0;
                best = Math.max(best, h[t] * (i - left));
            }
            st[top++] = i;
        }
        return best;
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
            out.append(String.valueOf(solve(ints(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
