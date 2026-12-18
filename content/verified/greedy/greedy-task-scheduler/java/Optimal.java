import java.io.*;
import java.util.*;

public class Optimal {
    static int solve(String tasks, int n) {
        int len = tasks.length();
        if (len == 0) return 0;
        int[] cnt = new int[26];
        for (int i = 0; i < len; i++) cnt[tasks.charAt(i) - 'A']++;
        int maxf = 0;
        for (int v : cnt) maxf = Math.max(maxf, v);
        int maxc = 0;
        for (int v : cnt) if (v == maxf) maxc++;
        return Math.max(len, (maxf - 1) * (n + 1) + maxc);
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
            out.append(String.valueOf(solve(f[0], Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
