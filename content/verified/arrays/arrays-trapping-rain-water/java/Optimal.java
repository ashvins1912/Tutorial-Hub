import java.io.*;

public class Optimal {
    static int solve(int[] h) {
        int lo = 0, hi = h.length - 1, leftMax = 0, rightMax = 0, total = 0;
        while (lo < hi) {
            if (h[lo] < h[hi]) {
                leftMax = Math.max(leftMax, h[lo]);
                total += leftMax - h[lo];
                lo++;
            } else {
                rightMax = Math.max(rightMax, h[hi]);
                total += rightMax - h[hi];
                hi--;
            }
        }
        return total;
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
        while ((line = br.readLine()) != null) out.append(solve(ints(line.split(";", -1)[0]))).append('\n');
        System.out.print(out);
    }
}
